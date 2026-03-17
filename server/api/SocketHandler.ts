import { Server as SocketServer } from 'socket.io';
import { slaveManager } from '../slave/SlaveManager';
import { ModbusServer } from '../slave/ModbusServer';
import { masterManager } from '../master/MasterManager';
import { logger } from '../shared/Logger';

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

    // Periodic stats broadcast
    setInterval(() => {
      if (this.modbusServer) {
        this.io.emit('modbus-stats', this.modbusServer.getStats());
      }
    }, 1000);
  }

  public setModbusServer(server: ModbusServer) {
    this.modbusServer = server;
    
    // Listen for client updates
    server.on('clients-update', (clients) => {
      this.io.emit('modbus-clients', clients);
    });

    // Listen for activity
    server.on('activity', (activity) => {
      this.io.emit('modbus-activity', activity);
    });
  }

  public broadcastUpdate() {
    this.io.emit('slaves-update', slaveManager.getAllSlaves());
    if (this.modbusServer) {
      this.io.emit('modbus-stats', this.modbusServer.getStats());
    }
  }

  private setupHandlers() {
    this.io.on('connection', (socket) => {
      logger.info('Socket', `Client connected: ${socket.id}`);
      
      socket.emit('slaves-update', slaveManager.getAllSlaves());
      socket.emit('config-update', slaveManager.getConfig());
      socket.emit('error-config-update', slaveManager.getErrorConfig());
      socket.emit('logs-init', logger.getLogs());
      socket.emit('templates-update', slaveManager.getTemplates());
      if (this.modbusServer) {
        socket.emit('modbus-stats', this.modbusServer.getStats());
        socket.emit('modbus-clients', this.modbusServer.getClients());
      }

      // Master handlers (multi-connection support)
      socket.on('master-connect', async ({ connectionId, host, port }) => {
        const master = masterManager.getConnection(connectionId);
        const result = await master.connect(host, port);
        socket.emit('master-status', { connectionId, connected: result.success, error: result.error });
      });

      socket.on('master-disconnect', async ({ connectionId }) => {
        const master = masterManager.getConnection(connectionId);
        await master.disconnect();
        socket.emit('master-status', { connectionId, connected: false });
      });

      socket.on('master-read', async ({ connectionId, unitId, address, quantity, type }) => {
        const master = masterManager.getConnection(connectionId);
        const result = await master.readRegisters(unitId, address, quantity, type);
        socket.emit('master-read-result', { connectionId, ...result });
      });

      socket.on('master-write', async ({ connectionId, unitId, address, value, type }) => {
        const master = masterManager.getConnection(connectionId);
        const result = await master.writeRegister(unitId, address, value, type);
        socket.emit('master-write-result', { connectionId, ...result });
      });

      socket.on('master-start-polling', ({ connectionId, unitId, address, quantity, type, interval }) => {
        masterManager.startPolling(connectionId, unitId, address, quantity, type, interval, (result) => {
          socket.emit('master-read-result', { connectionId, ...result });
        });
      });

      socket.on('master-stop-polling', ({ connectionId }) => {
        masterManager.stopPolling(connectionId);
      });

      socket.on('master-remove', ({ connectionId }) => {
        masterManager.removeConnection(connectionId);
      });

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
        slaveManager.updateRegister(unitId, type, address, value);
        this.broadcastUpdate();
      });

      socket.on('batch-update-registers', ({ unitId, type, startAddress, endAddress, value }) => {
        logger.debug('Socket', `Batch update: Unit ${unitId}, ${type} ${startAddress}-${endAddress} = ${value}`);
        slaveManager.batchUpdateRegisters(unitId, type, startAddress, endAddress, value);
        this.broadcastUpdate();
      });

      socket.on('toggle-simulation', ({ unitId, running }) => {
        logger.info('Socket', `Toggle simulation: Unit ${unitId}, Running ${running}`);
        slaveManager.toggleSimulation(unitId, running);
        this.broadcastUpdate();
      });

      socket.on('update-rules', ({ unitId, rules }) => {
        logger.info('Socket', `Update rules: Unit ${unitId}, Rules count ${rules.length}`);
        slaveManager.updateRules(unitId, rules);
        this.broadcastUpdate();
      });

      socket.on('update-tags', ({ unitId, tags }) => {
        logger.info('Socket', `Update tags: Unit ${unitId}, Tags count ${tags.length}`);
        slaveManager.updateTags(unitId, tags);
        this.broadcastUpdate();
      });

      socket.on('update-watchlist', ({ unitId, watchlist }) => {
        logger.info('Socket', `Update watchlist: Unit ${unitId}, Items count ${watchlist.length}`);
        slaveManager.updateWatchlist(unitId, watchlist);
        this.broadcastUpdate();
      });

      socket.on('update-templates', (templates) => {
        logger.info('Socket', `Update templates: Count ${templates.length}`);
        slaveManager.updateTemplates(templates);
        this.io.emit('templates-update', slaveManager.getTemplates());
      });

      socket.on('create-snapshot', ({ unitId, name }) => {
        logger.info('Socket', `Creating snapshot: Unit ${unitId}, Name ${name}`);
        slaveManager.createSnapshot(unitId, name);
        this.broadcastUpdate();
      });

      socket.on('apply-snapshot', ({ unitId, snapshotId }) => {
        logger.info('Socket', `Applying snapshot: Unit ${unitId}, ID ${snapshotId}`);
        slaveManager.applySnapshot(unitId, snapshotId);
        this.broadcastUpdate();
      });

      socket.on('delete-snapshot', ({ unitId, snapshotId }) => {
        logger.info('Socket', `Deleting snapshot: Unit ${unitId}, ID ${snapshotId}`);
        slaveManager.deleteSnapshot(unitId, snapshotId);
        this.broadcastUpdate();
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
