import { Server as SocketServer } from 'socket.io';
import { slaveManager } from '../state/SlaveManager';
import { ModbusServer } from '../modbus/ModbusServer';
import { logger } from '../utils/Logger';

// Force Git to recognize this file
export class SocketHandler {
  private io: SocketServer;
  private modbusServer?: ModbusServer;

  constructor(io: SocketServer) {
    this.io = io;
    this.setupHandlers();
    
    // Listen for new logs and broadcast them
    logger.on('new-log', (log) => {
      this.io.emit('new-log', log);
    });
  }

  public setModbusServer(server: ModbusServer) {
    this.modbusServer = server;
  }

  public broadcastUpdate() {
    this.io.emit('slaves-update', slaveManager.getAllSlaves());
  }

  private setupHandlers() {
    this.io.on('connection', (socket) => {
      logger.info('Socket', `Client connected: ${socket.id}`);
      
      socket.emit('slaves-update', slaveManager.getAllSlaves());
      socket.emit('config-update', slaveManager.getConfig());
      socket.emit('error-config-update', slaveManager.getErrorConfig());
      socket.emit('logs-init', logger.getLogs());

      socket.on('add-slave', ({ unitId, name }) => {
        logger.info('Socket', `Adding slave: Unit ${unitId}, Name ${name}`);
        if (!slaveManager.getSlave(unitId)) {
          slaveManager.createSlave(unitId, name);
          this.broadcastUpdate();
        }
      });

      socket.on('remove-slave', (unitId) => {
        logger.info('Socket', `Removing slave: Unit ${unitId}`);
        slaveManager.removeSlave(unitId);
        this.broadcastUpdate();
      });

      socket.on('update-register', ({ unitId, type, address, value }) => {
        logger.debug('Socket', `Manual update: Unit ${unitId}, ${type} ${address} = ${value}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          if (type === 'holding') {
            (slave.holdingRegisters as number[])[address] = value;
          } else if (type === 'input') {
            (slave.inputRegisters as number[])[address] = value;
          } else if (type === 'coil') {
            (slave.coils as number[])[address] = value ? 1 : 0;
          } else if (type === 'discrete') {
            (slave.discreteInputs as number[])[address] = value ? 1 : 0;
          }
          this.broadcastUpdate();
        }
      });

      socket.on('batch-update-registers', ({ unitId, type, startAddress, endAddress, value }) => {
        logger.debug('Socket', `Batch update: Unit ${unitId}, ${type} ${startAddress}-${endAddress} = ${value}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          let targetArray: number[];
          if (type === 'holding') targetArray = slave.holdingRegisters as number[];
          else if (type === 'input') targetArray = slave.inputRegisters as number[];
          else if (type === 'coil') targetArray = slave.coils as number[];
          else if (type === 'discrete') targetArray = slave.discreteInputs as number[];
          else return;

          const val = (type === 'coil' || type === 'discrete') ? (value ? 1 : 0) : value;
          for (let i = startAddress; i <= endAddress; i++) {
            if (i >= 0 && i < targetArray.length) {
              targetArray[i] = val;
            }
          }
          this.broadcastUpdate();
        }
      });

      socket.on('toggle-simulation', ({ unitId, running }) => {
        logger.info('Socket', `Toggle simulation: Unit ${unitId}, Running ${running}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          slave.simulationRunning = running;
          this.broadcastUpdate();
        }
      });

      socket.on('update-rules', ({ unitId, rules }) => {
        logger.info('Socket', `Update rules: Unit ${unitId}, Rules count ${rules.length}`);
        const slave = slaveManager.getSlave(unitId);
        if (slave) {
          slave.simulationRules = rules;
          this.broadcastUpdate();
        }
      });

      socket.on('update-config', (config) => {
        logger.info('Socket', `Update global config: Protocol ${config.protocol}`);
        slaveManager.updateConfig(config);
        const fullConfig = slaveManager.getConfig();
        this.io.emit('config-update', fullConfig);
        this.io.emit('error-config-update', fullConfig.error);
        
        if (this.modbusServer) {
          this.modbusServer.restart();
        }
      });

      socket.on('update-error-config', (config) => {
        logger.info('Socket', `Update error config: Enabled ${config.enabled}`);
        slaveManager.updateErrorConfig(config);
        this.io.emit('error-config-update', slaveManager.getErrorConfig());
      });

      socket.on('update-stress-config', (config) => {
        logger.info('Socket', `Update stress config: Enabled ${config.enabled}`);
        slaveManager.updateStressConfig(config);
        this.io.emit('config-update', slaveManager.getConfig());
      });

      socket.on('import-config', (fullConfig) => {
        logger.info('Socket', 'Importing full configuration');
        slaveManager.setFullConfig(fullConfig);
        this.broadcastUpdate();
        this.io.emit('config-update', slaveManager.getConfig());
        this.io.emit('error-config-update', slaveManager.getErrorConfig());
        if (this.modbusServer) {
          this.modbusServer.restart();
        }
      });

      socket.on('disconnect', () => {
        logger.info('Socket', `Client disconnected: ${socket.id}`);
      });
    });
  }
}
