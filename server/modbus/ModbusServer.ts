import Modbus from 'jsmodbus';
import { Server as NetServer } from 'net';
import ModbusRTU from 'modbus-serial';
import { slaveManager } from '../state/SlaveManager';
import { logger } from '../utils/Logger';

// Force Git to recognize this file
export class ModbusServer {
  private netServer?: NetServer;
  private modbusTcpServer?: any;
  private modbusRtuServer?: any;
  private onDataChange: () => void;
  private stats = {
    connectedClients: 0,
    totalRequests: 0,
    totalErrors: 0,
    totalLatency: 0,
    requestCountInWindow: 0,
    lastWindowTime: Date.now(),
    reqsPerSecond: 0,
    avgLatency: 0,
    errorRate: 0
  };
  private statsInterval?: NodeJS.Timeout;

  constructor(onDataChange: () => void) {
    this.onDataChange = onDataChange;
    this.restart();
    this.startStatsInterval();
  }

  private startStatsInterval() {
    this.statsInterval = setInterval(() => {
      const now = Date.now();
      const elapsed = (now - this.stats.lastWindowTime) / 1000;
      if (elapsed >= 1) {
        this.stats.reqsPerSecond = Math.round(this.stats.requestCountInWindow / elapsed);
        this.stats.requestCountInWindow = 0;
        this.stats.lastWindowTime = now;
        
        if (this.stats.totalRequests > 0) {
          this.stats.avgLatency = Math.round(this.stats.totalLatency / this.stats.totalRequests);
          this.stats.errorRate = parseFloat(((this.stats.totalErrors / this.stats.totalRequests) * 100).toFixed(2));
        }
      }
    }, 1000);
  }

  public getStats() {
    return {
      connectedClients: this.stats.connectedClients,
      reqsPerSecond: this.stats.reqsPerSecond,
      avgLatency: this.stats.avgLatency,
      errorRate: this.stats.errorRate,
      totalRequests: this.stats.totalRequests
    };
  }

  public restart() {
    this.stop();
    const config = slaveManager.getConfig();
    if (config.protocol === 'TCP') {
      this.startTcp(config.tcpPort);
    } else {
      this.startRtu(config.rtu);
    }
  }

  private stop() {
    if (this.netServer) {
      this.netServer.close();
      this.netServer = undefined;
      logger.info('ModbusServer', 'TCP Server stopped');
    }
    this.modbusTcpServer = undefined;
    
    if (this.modbusRtuServer) {
      if (typeof this.modbusRtuServer.close === 'function') {
        this.modbusRtuServer.close();
      }
      this.modbusRtuServer = undefined;
      logger.info('ModbusServer', 'RTU Server stopped');
    }
  }

  private startTcp(port: number) {
    this.netServer = new NetServer();
    
    this.netServer.on('connection', (socket) => {
      this.stats.connectedClients++;
      socket.on('close', () => {
        this.stats.connectedClients--;
      });
      
      const config = slaveManager.getConfig();
      if (config.stress.enabled && config.stress.disconnectChance > 0) {
        if (Math.random() * 100 < config.stress.disconnectChance) {
          logger.warn('Stress', `Randomly dropping connection from ${socket.remoteAddress}`);
          socket.destroy();
          return;
        }
      }
      
      // Intercept socket.emit for incoming packet loss and fragmentation
      const originalEmit = socket.emit.bind(socket);
      (socket as any).emit = function(event: string | symbol, ...args: any[]) {
        if (event === 'data') {
          const data = args[0] as Buffer;
          const currentConfig = slaveManager.getConfig();
          if (currentConfig.stress.enabled) {
            // Packet Loss (Incoming)
            if (currentConfig.stress.packetLossChance > 0 && Math.random() * 100 < currentConfig.stress.packetLossChance) {
              logger.warn('Stress', `Dropping incoming packet from ${socket.remoteAddress}`);
              return false; // Stop emission
            }

            // Burst Loss (Incoming)
            if (currentConfig.stress.burstLossFrequency > 0 && Math.random() * 100 < currentConfig.stress.burstLossFrequency) {
              const burstSize = Math.floor(Math.random() * (currentConfig.stress.burstLossSize || 1)) + 1;
              logger.warn('Stress', `Burst dropping ${burstSize} incoming packets from ${socket.remoteAddress}`);
              return false; // Stop emission
            }

            // Fragmentation (Incoming)
            if (currentConfig.stress.fragmentationChance > 0 && Math.random() * 100 < currentConfig.stress.fragmentationChance) {
              if (Buffer.isBuffer(data) && data.length > 1) {
                logger.warn('Stress', `Fragmenting incoming packet from ${socket.remoteAddress}`);
                const splitPoint = Math.max(1, Math.floor(data.length / 2));
                const chunk1 = data.subarray(0, splitPoint);
                const chunk2 = data.subarray(splitPoint);
                
                originalEmit('data', chunk1);
                setTimeout(() => {
                  if (!socket.destroyed) {
                    originalEmit('data', chunk2);
                  }
                }, Math.random() * 50 + 10); // 10-60ms delay
                return true;
              }
            }
          }
        }
        return originalEmit(event, ...args);
      };

      // Intercept socket.write for outgoing packet loss and fragmentation
      const originalWrite = socket.write.bind(socket);
      (socket as any).write = function(chunk: any, encodingOrCb?: any, cb?: any) {
        const currentConfig = slaveManager.getConfig();
        const callback = typeof encodingOrCb === 'function' ? encodingOrCb : cb;
        const encoding = typeof encodingOrCb === 'string' ? encodingOrCb : undefined;

        if (currentConfig.stress.enabled) {
          // Packet Loss
          if (currentConfig.stress.packetLossChance > 0 && Math.random() * 100 < currentConfig.stress.packetLossChance) {
            logger.warn('Stress', `Dropping packet to ${socket.remoteAddress}`);
            if (callback) callback();
            return true;
          }

          // Burst Loss
          if (currentConfig.stress.burstLossFrequency > 0 && Math.random() * 100 < currentConfig.stress.burstLossFrequency) {
            const burstSize = Math.floor(Math.random() * (currentConfig.stress.burstLossSize || 1)) + 1;
            logger.warn('Stress', `Burst dropping ${burstSize} packets to ${socket.remoteAddress}`);
            if (callback) callback();
            return true;
          }

          // Fragmentation
          if (currentConfig.stress.fragmentationChance > 0 && Math.random() * 100 < currentConfig.stress.fragmentationChance) {
            logger.warn('Stress', `Fragmenting packet to ${socket.remoteAddress}`);
            const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding as BufferEncoding);
            
            if (buffer.length > 1) {
              const splitPoint = Math.max(1, Math.floor(buffer.length / 2));
              const chunk1 = buffer.subarray(0, splitPoint);
              const chunk2 = buffer.subarray(splitPoint);
              
              originalWrite(chunk1);
              setTimeout(() => {
                if (!socket.destroyed) {
                  originalWrite(chunk2, callback);
                }
              }, Math.random() * 50 + 10); // 10-60ms delay
              return true;
            }
          }
        }
        
        return originalWrite(chunk, encodingOrCb, cb);
      };

      logger.info('ModbusServer', `New TCP connection from ${socket.remoteAddress}`);
    });

    this.modbusTcpServer = new Modbus.server.TCP(this.netServer);
    this.setupTcpHandlers();
    this.netServer.listen(port, () => {
      logger.info('ModbusServer', `TCP Server listening on port ${port}`);
    });
  }

  private async applyStress() {
    const config = slaveManager.getConfig();
    if (config.stress.enabled && config.stress.jitterMax > 0) {
      let delay = 0;
      if (config.stress.jitterType === 'oscillating') {
        // Oscillating jitter: sine wave between min and max
        const range = config.stress.jitterMax - config.stress.jitterMin;
        const mid = config.stress.jitterMin + range / 2;
        const wave = Math.sin(Date.now() / 1000); // 1Hz oscillation
        delay = Math.floor(mid + (wave * (range / 2)));
      } else {
        // Uniform jitter
        delay = Math.floor(Math.random() * (config.stress.jitterMax - config.stress.jitterMin + 1)) + config.stress.jitterMin;
      }
      
      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  private checkException(unitId: number, address: number, quantity: number = 1): number | null {
    const slave = slaveManager.getSlave(unitId);
    if (!slave) return null;

    // Check global error first
    if (slaveManager.getErrorConfig().enabled) {
      return slaveManager.getErrorConfig().errorCode;
    }

    // Check address-specific exception rules
    // If any address in the requested range has an exception rule, trigger it based on probability
    for (const rule of slave.simulationRules) {
      if (rule.type === 'exception' && rule.address >= address && rule.address < address + quantity) {
        const prob = rule.probability ?? 100;
        if (Math.random() * 100 < prob) {
          return rule.exceptionCode ?? 0x03;
        }
      }
    }

    return null;
  }

  private startRtu(config: any) {
    logger.info('ModbusServer', `Starting RTU Server on ${config.path} (${config.baudRate}bps)`);
    
    const wrapCallback = (cb: any) => {
      return async (...args: any[]) => {
        const currentConfig = slaveManager.getConfig();
        if (currentConfig.stress.enabled) {
          if (currentConfig.stress.packetLossChance > 0 && Math.random() * 100 < currentConfig.stress.packetLossChance) {
            logger.warn('Stress', `Dropping RTU response`);
            return; // Drop packet
          }
          if (currentConfig.stress.burstLossFrequency > 0 && Math.random() * 100 < currentConfig.stress.burstLossFrequency) {
            const burstSize = Math.floor(Math.random() * (currentConfig.stress.burstLossSize || 1)) + 1;
            logger.warn('Stress', `Burst dropping ${burstSize} RTU responses`);
            return; // Drop packet
          }
          await this.applyStress();
        }
        cb(...args);
      };
    };

    const vector = {
      getHoldingRegister: (addr: number, unitId: number, cb: any) => {
        const wrappedCb = wrapCallback(cb);
        logger.debug('ModbusRTU', `Read Holding Register: Unit ${unitId}, Addr ${addr}`);
        const exc = this.checkException(unitId, addr);
        if (exc !== null) {
          logger.error('ModbusRTU', `Simulated Exception ${exc} for Unit ${unitId} at Addr ${addr}`);
          return wrappedCb(new Error('Simulated Exception ' + exc));
        }
        
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return wrappedCb(new Error('Invalid Unit ID'));
        
        const val = (slave.holdingRegisters as number[])[addr] || 0;
        wrappedCb(null, val);
      },
      getInputRegister: (addr: number, unitId: number, cb: any) => {
        const wrappedCb = wrapCallback(cb);
        logger.debug('ModbusRTU', `Read Input Register: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return wrappedCb(new Error('Invalid Unit ID'));
        const val = (slave.inputRegisters as number[])[addr] || 0;
        wrappedCb(null, val);
      },
      setRegister: (addr: number, value: number, unitId: number, cb: any) => {
        const wrappedCb = wrapCallback(cb);
        logger.info('ModbusRTU', `Write Register: Unit ${unitId}, Addr ${addr}, Value ${value}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          (slave.holdingRegisters as number[])[addr] = value;
          this.onDataChange();
        }
        wrappedCb(null);
      },
      getCoil: (addr: number, unitId: number, cb: any) => {
        const wrappedCb = wrapCallback(cb);
        logger.debug('ModbusRTU', `Read Coil: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return wrappedCb(new Error('Invalid Unit ID'));
        wrappedCb(null, (slave.coils as number[])[addr] ? true : false);
      },
      getDiscreteInput: (addr: number, unitId: number, cb: any) => {
        const wrappedCb = wrapCallback(cb);
        logger.debug('ModbusRTU', `Read Discrete Input: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return wrappedCb(new Error('Invalid Unit ID'));
        wrappedCb(null, (slave.discreteInputs as number[])[addr] ? true : false);
      },
      setCoil: (addr: number, value: boolean, unitId: number, cb: any) => {
        const wrappedCb = wrapCallback(cb);
        logger.info('ModbusRTU', `Write Coil: Unit ${unitId}, Addr ${addr}, Value ${value}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          (slave.coils as number[])[addr] = value ? 1 : 0;
          this.onDataChange();
        }
        wrappedCb(null);
      }
    };

    try {
      // modbus-serial ServerRTU constructor: (vector, options)
      // @ts-ignore
      const ServerRTU = ModbusRTU.ServerRTU;
      if (!ServerRTU) {
        throw new Error('ServerRTU not found in modbus-serial');
      }
      this.modbusRtuServer = new ServerRTU(vector, {
        path: config.path,
        baudRate: config.baudRate,
        dataBits: config.dataBits,
        stopBits: config.stopBits,
        parity: config.parity
      });
    } catch (e: any) {
      logger.error('ModbusServer', `Failed to start RTU Server: ${e.message}`);
    }
  }

  private async recordRequest(startTime: number, isError: boolean = false) {
    const latency = Date.now() - startTime;
    this.stats.totalRequests++;
    this.stats.requestCountInWindow++;
    this.stats.totalLatency += latency;
    if (isError) this.stats.totalErrors++;
  }

  private setupTcpHandlers() {
    this.modbusTcpServer.on('readHoldingRegisters', async (request: any, response: any, cb: any) => {
      const startTime = Date.now();
      await this.applyStress();
      const exc = this.checkException(request.unitId, request.address, request.quantity);
      if (exc !== null) {
        this.recordRequest(startTime, true);
        return cb(exc);
      }
      
      const details = {
        unitId: request.unitId,
        functionCode: 3,
        address: request.address,
        quantity: request.quantity,
        protocol: 'TCP'
      };
      logger.debug('ModbusTCP', `Read Holding Registers: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.quantity}`, details);
      const slave = slaveManager.getSlave(request.unitId);
      if (!slave) return cb(0x0B);
      if (slaveManager.getErrorConfig().enabled) return cb(slaveManager.getErrorConfig().errorCode);
      
      const start = request.address;
      const count = request.quantity;
      const values = [];
      const registers = slave.holdingRegisters as number[];
      for (let i = 0; i < count; i++) {
        values.push(registers[start + i] || 0);
      }
      response.body.values = values;
      this.recordRequest(startTime);
      cb();
    });

    this.modbusTcpServer.on('readInputRegisters', async (request: any, response: any, cb: any) => {
      const startTime = Date.now();
      await this.applyStress();
      const exc = this.checkException(request.unitId, request.address, request.quantity);
      if (exc !== null) {
        this.recordRequest(startTime, true);
        return cb(exc);
      }

      const details = {
        unitId: request.unitId,
        functionCode: 4,
        address: request.address,
        quantity: request.quantity,
        protocol: 'TCP'
      };
      logger.debug('ModbusTCP', `Read Input Registers: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.quantity}`, details);
      const slave = slaveManager.getSlave(request.unitId);
      if (!slave) return cb(0x0B);
      if (slaveManager.getErrorConfig().enabled) return cb(slaveManager.getErrorConfig().errorCode);
      
      const start = request.address;
      const count = request.quantity;
      const values = [];
      const registers = slave.inputRegisters as number[];
      for (let i = 0; i < count; i++) {
        values.push(registers[start + i] || 0);
      }
      response.body.values = values;
      this.recordRequest(startTime);
      cb();
    });

    this.modbusTcpServer.on('writeSingleRegister', async (request: any, response: any, cb: any) => {
      const startTime = Date.now();
      await this.applyStress();
      const details = {
        unitId: request.unitId,
        functionCode: 6,
        address: request.address,
        value: request.value,
        protocol: 'TCP'
      };
      logger.info('ModbusTCP', `Write Single Register: Unit ${request.unitId}, Addr ${request.address}, Value ${request.value}`, details);
      const slave = slaveManager.getSlave(request.unitId);
      if (slave) {
        (slave.holdingRegisters as number[])[request.address] = request.value;
        this.onDataChange();
      }
      this.recordRequest(startTime);
      cb();
    });

    this.modbusTcpServer.on('writeMultipleRegisters', async (request: any, response: any, cb: any) => {
      const startTime = Date.now();
      await this.applyStress();
      const details = {
        unitId: request.unitId,
        functionCode: 16,
        address: request.address,
        quantity: request.values.length,
        protocol: 'TCP'
      };
      logger.info('ModbusTCP', `Write Multiple Registers: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.values.length}`, details);
      const slave = slaveManager.getSlave(request.unitId);
      if (slave) {
        const start = request.address;
        const values = request.values;
        const registers = slave.holdingRegisters as number[];
        for (let i = 0; i < values.length; i++) {
          registers[start + i] = values[i];
        }
        this.onDataChange();
      }
      this.recordRequest(startTime);
      cb();
    });

    this.modbusTcpServer.on('readCoils', async (request: any, response: any, cb: any) => {
      const startTime = Date.now();
      await this.applyStress();
      const exc = this.checkException(request.unitId, request.address, request.quantity);
      if (exc !== null) {
        this.recordRequest(startTime, true);
        return cb(exc);
      }

      const details = {
        unitId: request.unitId,
        functionCode: 1,
        address: request.address,
        quantity: request.quantity,
        protocol: 'TCP'
      };
      logger.debug('ModbusTCP', `Read Coils: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.quantity}`, details);
      const slave = slaveManager.getSlave(request.unitId);
      if (!slave) return cb(0x0B);
      const start = request.address;
      const count = request.quantity;
      const values = [];
      const coils = slave.coils as number[];
      for (let i = 0; i < count; i++) {
        values.push(coils[start + i] ? true : false);
      }
      response.body.values = values;
      this.recordRequest(startTime);
      cb();
    });

    this.modbusTcpServer.on('readDiscreteInputs', async (request: any, response: any, cb: any) => {
      const startTime = Date.now();
      await this.applyStress();
      const exc = this.checkException(request.unitId, request.address, request.quantity);
      if (exc !== null) {
        this.recordRequest(startTime, true);
        return cb(exc);
      }

      const details = {
        unitId: request.unitId,
        functionCode: 2,
        address: request.address,
        quantity: request.quantity,
        protocol: 'TCP'
      };
      logger.debug('ModbusTCP', `Read Discrete Inputs: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.quantity}`, details);
      const slave = slaveManager.getSlave(request.unitId);
      if (!slave) return cb(0x0B);
      const start = request.address;
      const count = request.quantity;
      const values = [];
      const inputs = slave.discreteInputs as number[];
      for (let i = 0; i < count; i++) {
        values.push(inputs[start + i] ? true : false);
      }
      response.body.values = values;
      this.recordRequest(startTime);
      cb();
    });

    this.modbusTcpServer.on('writeSingleCoil', async (request: any, response: any, cb: any) => {
      const startTime = Date.now();
      await this.applyStress();
      const details = {
        unitId: request.unitId,
        functionCode: 5,
        address: request.address,
        value: request.value,
        protocol: 'TCP'
      };
      logger.info('ModbusTCP', `Write Single Coil: Unit ${request.unitId}, Addr ${request.address}, Value ${request.value}`, details);
      const slave = slaveManager.getSlave(request.unitId);
      if (slave) {
        (slave.coils as number[])[request.address] = request.value ? 1 : 0;
        this.onDataChange();
      }
      this.recordRequest(startTime);
      cb();
    });
  }
}
