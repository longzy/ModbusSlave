import Modbus from 'jsmodbus';
import { Server as NetServer } from 'net';
import ModbusRTU from 'modbus-serial';
import { slaveManager } from '../state/SlaveManager';
import { logger } from '../utils/Logger';

export class ModbusServer {
  private netServer?: NetServer;
  private modbusTcpServer?: any;
  private modbusRtuServer?: any;
  private onDataChange: () => void;

  constructor(onDataChange: () => void) {
    this.onDataChange = onDataChange;
    this.restart();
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
      this.modbusRtuServer = undefined;
      logger.info('ModbusServer', 'RTU Server stopped');
    }
  }

  private startTcp(port: number) {
    this.netServer = new NetServer();
    this.modbusTcpServer = new Modbus.server.TCP(this.netServer);
    this.setupTcpHandlers();
    this.netServer.listen(port, () => {
      logger.info('ModbusServer', `TCP Server listening on port ${port}`);
    });
  }

  private startRtu(config: any) {
    logger.info('ModbusServer', `Starting RTU Server on ${config.path} (${config.baudRate}bps)`);
    
    const vector = {
      getHoldingRegister: (addr: number, unitId: number, cb: any) => {
        logger.debug('ModbusRTU', `Read Holding Register: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) {
          logger.warn('ModbusRTU', `Invalid Unit ID: ${unitId}`);
          return cb(new Error('Invalid Unit ID'));
        }
        if (slaveManager.getErrorConfig().enabled) {
          logger.error('ModbusRTU', `Simulated Error for Unit ${unitId}`);
          return cb(new Error('Simulated Error'));
        }
        
        const val = (slave.holdingRegisters as number[])[addr] || 0;
        cb(null, val);
      },
      getInputRegister: (addr: number, unitId: number, cb: any) => {
        logger.debug('ModbusRTU', `Read Input Register: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return cb(new Error('Invalid Unit ID'));
        const val = (slave.inputRegisters as number[])[addr] || 0;
        cb(null, val);
      },
      setRegister: (addr: number, value: number, unitId: number, cb: any) => {
        logger.info('ModbusRTU', `Write Register: Unit ${unitId}, Addr ${addr}, Value ${value}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          (slave.holdingRegisters as number[])[addr] = value;
          this.onDataChange();
        }
        cb(null);
      },
      getCoil: (addr: number, unitId: number, cb: any) => {
        logger.debug('ModbusRTU', `Read Coil: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return cb(new Error('Invalid Unit ID'));
        cb(null, (slave.coils as number[])[addr] ? true : false);
      },
      getDiscreteInput: (addr: number, unitId: number, cb: any) => {
        logger.debug('ModbusRTU', `Read Discrete Input: Unit ${unitId}, Addr ${addr}`);
        const slave = slaveManager.getSlave(unitId);
        if (!slave) return cb(new Error('Invalid Unit ID'));
        cb(null, (slave.discreteInputs as number[])[addr] ? true : false);
      },
      setCoil: (addr: number, value: boolean, unitId: number, cb: any) => {
        logger.info('ModbusRTU', `Write Coil: Unit ${unitId}, Addr ${addr}, Value ${value}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          (slave.coils as number[])[addr] = value ? 1 : 0;
          this.onDataChange();
        }
        cb(null);
      }
    };

    try {
      // @ts-ignore
      const RTUServer = ModbusRTU.ServerRTU || (ModbusRTU as any).default?.ServerRTU;
      if (!RTUServer) {
        throw new Error('Could not find ServerRTU in modbus-serial package');
      }
      this.modbusRtuServer = new RTUServer(config.path, {
        baudRate: config.baudRate,
        dataBits: config.dataBits,
        stopBits: config.stopBits,
        parity: config.parity
      }, vector);
    } catch (e: any) {
      logger.error('ModbusServer', `Failed to start RTU Server: ${e.message}`);
    }
  }

  private setupTcpHandlers() {
    this.modbusTcpServer.on('readHoldingRegisters', (request: any, response: any, cb: any) => {
      logger.debug('ModbusTCP', `Read Holding Registers: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.quantity}`);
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
      cb();
    });

    this.modbusTcpServer.on('readInputRegisters', (request: any, response: any, cb: any) => {
      logger.debug('ModbusTCP', `Read Input Registers: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.quantity}`);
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
      cb();
    });

    this.modbusTcpServer.on('writeSingleRegister', (request: any, response: any, cb: any) => {
      logger.info('ModbusTCP', `Write Single Register: Unit ${request.unitId}, Addr ${request.address}, Value ${request.value}`);
      const slave = slaveManager.getSlave(request.unitId);
      if (slave) {
        (slave.holdingRegisters as number[])[request.address] = request.value;
        this.onDataChange();
      }
      cb();
    });

    this.modbusTcpServer.on('writeMultipleRegisters', (request: any, response: any, cb: any) => {
      logger.info('ModbusTCP', `Write Multiple Registers: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.values.length}`);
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
      cb();
    });

    this.modbusTcpServer.on('readCoils', (request: any, response: any, cb: any) => {
      logger.debug('ModbusTCP', `Read Coils: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.quantity}`);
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
      cb();
    });

    this.modbusTcpServer.on('readDiscreteInputs', (request: any, response: any, cb: any) => {
      logger.debug('ModbusTCP', `Read Discrete Inputs: Unit ${request.unitId}, Addr ${request.address}, Qty ${request.quantity}`);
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
      cb();
    });

    this.modbusTcpServer.on('writeSingleCoil', (request: any, response: any, cb: any) => {
      logger.info('ModbusTCP', `Write Single Coil: Unit ${request.unitId}, Addr ${request.address}, Value ${request.value}`);
      const slave = slaveManager.getSlave(request.unitId);
      if (slave) {
        (slave.coils as number[])[request.address] = request.value ? 1 : 0;
        this.onDataChange();
      }
      cb();
    });
  }
}
