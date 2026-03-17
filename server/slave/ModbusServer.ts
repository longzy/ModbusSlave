import { Server as NetServer, Socket } from 'net';
import { createRequire } from 'module';
import { EventEmitter } from 'events';
const require = createRequire(import.meta.url);

let ModbusRTU_CJS: any = null;
try {
  ModbusRTU_CJS = require('modbus-serial');
} catch (e) {
  console.error('Failed to load modbus-serial via require:', e);
}

// @ts-ignore
const ServerTCP = ModbusRTU_CJS?.ServerTCP;
// @ts-ignore
const ServerSerial = ModbusRTU_CJS?.ServerSerial;

import { slaveManager } from './SlaveManager';
import { logger } from '../shared/Logger';

export interface ModbusClient {
  id: string;
  address: string;
  port: number;
  connectTime: number;
}

// Force Git to recognize this file
export class ModbusServer extends EventEmitter {
  private modbusTcpServer?: any;
  private modbusRtuServer?: any;
  private onDataChange: () => void;
  private clients: Map<string, ModbusClient> = new Map();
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
    super();
    this.onDataChange = onDataChange;
    this.restart();
    this.startStatsInterval();
  }

  public getClients(): ModbusClient[] {
    return Array.from(this.clients.values());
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
    if (this.modbusTcpServer) {
      if (typeof this.modbusTcpServer.close === 'function') {
        this.modbusTcpServer.close();
      }
      this.modbusTcpServer = undefined;
      logger.info('ModbusServer', 'TCP Server stopped');
    }
    
    if (this.modbusRtuServer) {
      if (typeof this.modbusRtuServer.close === 'function') {
        this.modbusRtuServer.close();
      }
      this.modbusRtuServer = undefined;
      logger.info('ModbusServer', 'RTU Server stopped');
    }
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

  private async recordRequest(startTime: number, isError: boolean = false, type?: string, unitId?: number, address?: number) {
    const latency = Date.now() - startTime;
    this.stats.totalRequests++;
    this.stats.requestCountInWindow++;
    this.stats.totalLatency += latency;
    if (isError) this.stats.totalErrors++;

    this.emit('activity', {
      type: type || 'unknown',
      unitId,
      address,
      timestamp: Date.now(),
      isError
    });
  }

  private createVector(protocol: 'TCP' | 'RTU') {
    const wrapCallback = (cb: any, startTime: number, type: string, unitId: number, address: number) => {
      return async (...args: any[]) => {
        const currentConfig = slaveManager.getConfig();
        const isError = args[0] !== null;
        
        if (currentConfig.stress.enabled) {
          if (currentConfig.stress.packetLossChance > 0 && Math.random() * 100 < currentConfig.stress.packetLossChance) {
            logger.warn('Stress', `Dropping ${protocol} response`);
            this.recordRequest(startTime, true, type, unitId, address);
            return; // Drop packet
          }
          if (currentConfig.stress.burstLossFrequency > 0 && Math.random() * 100 < currentConfig.stress.burstLossFrequency) {
            const burstSize = Math.floor(Math.random() * (currentConfig.stress.burstLossSize || 1)) + 1;
            logger.warn('Stress', `Burst dropping ${burstSize} ${protocol} responses`);
            this.recordRequest(startTime, true, type, unitId, address);
            return; // Drop packet
          }
          await this.applyStress();
        }
        
        this.recordRequest(startTime, isError, type, unitId, address);
        cb(...args);
      };
    };

    return {
      getHoldingRegister: (addr: number, unitId: number, cb: any) => {
        const startTime = Date.now();
        const wrappedCb = wrapCallback(cb, startTime, 'read-holding', unitId, addr);
        logger.debug(`Modbus${protocol}`, `Read Holding Register: Unit ${unitId}, Addr ${addr}`);
        const exc = this.checkException(unitId, addr);
        if (exc !== null) {
          logger.error(`Modbus${protocol}`, `Simulated Exception ${exc} for Unit ${unitId} at Addr ${addr}`);
          return wrappedCb(new Error('Simulated Exception ' + exc));
        }
        
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return wrappedCb(new Error('Invalid Unit ID'));
        
        const val = (slave.holdingRegisters as number[])[addr] || 0;
        wrappedCb(null, val);
      },
      getInputRegister: (addr: number, unitId: number, cb: any) => {
        const startTime = Date.now();
        const wrappedCb = wrapCallback(cb, startTime, 'read-input', unitId, addr);
        logger.debug(`Modbus${protocol}`, `Read Input Register: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return wrappedCb(new Error('Invalid Unit ID'));
        const val = (slave.inputRegisters as number[])[addr] || 0;
        wrappedCb(null, val);
      },
      setRegister: (addr: number, value: number, unitId: number, cb: any) => {
        const startTime = Date.now();
        const wrappedCb = wrapCallback(cb, startTime, 'write-holding', unitId, addr);
        logger.info(`Modbus${protocol}`, `Write Register: Unit ${unitId}, Addr ${addr}, Value ${value}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          (slave.holdingRegisters as number[])[addr] = value;
          this.onDataChange();
        }
        wrappedCb(null);
      },
      getCoil: (addr: number, unitId: number, cb: any) => {
        const startTime = Date.now();
        const wrappedCb = wrapCallback(cb, startTime, 'read-coil', unitId, addr);
        logger.debug(`Modbus${protocol}`, `Read Coil: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return wrappedCb(new Error('Invalid Unit ID'));
        wrappedCb(null, (slave.coils as number[])[addr] ? true : false);
      },
      getDiscreteInput: (addr: number, unitId: number, cb: any) => {
        const startTime = Date.now();
        const wrappedCb = wrapCallback(cb, startTime, 'read-discrete', unitId, addr);
        logger.debug(`Modbus${protocol}`, `Read Discrete Input: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return wrappedCb(new Error('Invalid Unit ID'));
        wrappedCb(null, (slave.discreteInputs as number[])[addr] ? true : false);
      },
      setCoil: (addr: number, value: boolean, unitId: number, cb: any) => {
        const startTime = Date.now();
        const wrappedCb = wrapCallback(cb, startTime, 'write-coil', unitId, addr);
        logger.info(`Modbus${protocol}`, `Write Coil: Unit ${unitId}, Addr ${addr}, Value ${value}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          (slave.coils as number[])[addr] = value ? 1 : 0;
          this.onDataChange();
        }
        wrappedCb(null);
      }
    };
  }

  private startTcp(port: number) {
    try {
      // @ts-ignore
      const ActualServerTCP = ServerTCP || ModbusRTU_CJS?.ServerTCP;
      if (!ActualServerTCP) {
        throw new Error('ServerTCP not found in modbus-serial');
      }
      
      const vector = this.createVector('TCP');
      this.modbusTcpServer = new ActualServerTCP(vector, { host: '0.0.0.0', port: port, unitID: 255 });
      
      // Access the underlying net.Server to add stress testing and connection tracking
      const netServer = this.modbusTcpServer._server as NetServer;
      if (netServer) {
        netServer.on('connection', (socket: Socket) => {
          const clientId = `${socket.remoteAddress}:${socket.remotePort}`;
          const client: ModbusClient = {
            id: clientId,
            address: socket.remoteAddress || 'unknown',
            port: socket.remotePort || 0,
            connectTime: Date.now()
          };
          
          this.clients.set(clientId, client);
          this.stats.connectedClients++;
          this.emit('clients-update', this.getClients());
          logger.info('ModbusTCP', `New Modbus Master connected from ${socket.remoteAddress}:${socket.remotePort}`);

          socket.on('close', () => {
            this.clients.delete(clientId);
            this.stats.connectedClients--;
            this.emit('clients-update', this.getClients());
            logger.info('ModbusTCP', `Modbus Master disconnected: ${clientId}`);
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
              
              // Log incoming raw packet
              if (Buffer.isBuffer(data)) {
                const hexString = data.toString('hex').toUpperCase();
                const spacedHex = hexString.match(/.{1,2}/g)?.join(' ') || hexString;
                logger.debug('ModbusTCP', `RX: ${spacedHex}`, {
                  hexDump: hexString,
                  direction: 'RX',
                  protocol: 'TCP',
                  client: socket.remoteAddress
                });
              }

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

            const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding as BufferEncoding);
            
            // Log outgoing raw packet
            if (Buffer.isBuffer(buffer)) {
              const hexString = buffer.toString('hex').toUpperCase();
              const spacedHex = hexString.match(/.{1,2}/g)?.join(' ') || hexString;
              logger.debug('ModbusTCP', `TX: ${spacedHex}`, {
                hexDump: hexString,
                direction: 'TX',
                protocol: 'TCP',
                client: socket.remoteAddress
              });
            }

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
      }
      
      logger.info('ModbusServer', `TCP Server listening on port ${port}`);
    } catch (e: any) {
      logger.error('ModbusServer', `Failed to start TCP Server: ${e.message}`);
    }
  }

  private startRtu(config: any) {
    logger.info('ModbusServer', `Starting RTU Server on ${config.path} (${config.baudRate}bps)`);
    
    try {
      // Diagnostic log
      logger.debug('ModbusServer', `ModbusRTU_CJS keys: ${Object.keys(ModbusRTU_CJS || {}).join(', ')}`);

      // @ts-ignore
      const ActualServerRTU = ServerSerial || ModbusRTU_CJS?.ServerSerial;
      if (!ActualServerRTU) {
        throw new Error('ServerSerial not found in modbus-serial');
      }
      
      const vector = this.createVector('RTU');
      this.modbusRtuServer = new ActualServerRTU(vector, {
        path: config.path,
        baudRate: config.baudRate,
        dataBits: config.dataBits,
        stopBits: config.stopBits,
        parity: config.parity
      });

      if (this.modbusRtuServer._serverPath) {
        const port = this.modbusRtuServer._serverPath;
        
        // Intercept incoming data
        const originalEmit = port.emit.bind(port);
        (port as any).emit = function(event: string | symbol, ...args: any[]) {
          if (event === 'data') {
            const data = args[0] as Buffer;
            if (Buffer.isBuffer(data)) {
              const hexString = data.toString('hex').toUpperCase();
              const spacedHex = hexString.match(/.{1,2}/g)?.join(' ') || hexString;
              logger.debug('ModbusRTU', `RX: ${spacedHex}`, {
                hexDump: hexString,
                direction: 'RX',
                protocol: 'RTU',
                client: config.path
              });
            }
          }
          return originalEmit(event, ...args);
        };

        // Intercept outgoing data
        const originalWrite = port.write.bind(port);
        (port as any).write = function(chunk: any, encodingOrCb?: any, cb?: any) {
          const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encodingOrCb === 'string' ? (encodingOrCb as BufferEncoding) : undefined);
          if (Buffer.isBuffer(buffer)) {
            const hexString = buffer.toString('hex').toUpperCase();
            const spacedHex = hexString.match(/.{1,2}/g)?.join(' ') || hexString;
            logger.debug('ModbusRTU', `TX: ${spacedHex}`, {
              hexDump: hexString,
              direction: 'TX',
              protocol: 'RTU',
              client: config.path
            });
          }
          return originalWrite(chunk, encodingOrCb, cb);
        };

        port.on('error', (err: any) => {
          logger.error('ModbusServer', `RTU Port Error: ${err.message}`);
        });
      }
      
      this.modbusRtuServer.on('error', (err: any) => {
        logger.error('ModbusServer', `RTU Server Error: ${err.message}`);
      });
    } catch (e: any) {
      logger.error('ModbusServer', `Failed to start RTU Server: ${e.message}`);
    }
  }
}
