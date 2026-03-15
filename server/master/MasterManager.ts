import { ModbusMaster } from './ModbusMaster';
import { logger } from '../shared/Logger';

export class MasterManager {
  private connections: Map<string, ModbusMaster> = new Map();
  private pollingTasks: Map<string, NodeJS.Timeout> = new Map();

  public getConnection(id: string): ModbusMaster {
    if (!this.connections.has(id)) {
      logger.info('MasterManager', `Creating new master connection instance: ${id}`);
      this.connections.set(id, new ModbusMaster());
    }
    return this.connections.get(id)!;
  }

  public startPolling(
    id: string,
    unitId: number,
    address: number,
    quantity: number,
    type: 'holding' | 'input' | 'coil' | 'discrete',
    intervalMs: number,
    onData: (result: any) => void
  ) {
    this.stopPolling(id); // Clear existing
    const master = this.getConnection(id);
    
    logger.info('MasterManager', `Starting polling for ${id} every ${intervalMs}ms`);
    
    // Execute immediately once
    master.readRegisters(unitId, address, quantity, type).then(onData);

    const timer = setInterval(async () => {
      const result = await master.readRegisters(unitId, address, quantity, type);
      onData(result);
    }, intervalMs);
    
    this.pollingTasks.set(id, timer);
  }

  public stopPolling(id: string) {
    if (this.pollingTasks.has(id)) {
      logger.info('MasterManager', `Stopping polling for ${id}`);
      clearInterval(this.pollingTasks.get(id)!);
      this.pollingTasks.delete(id);
    }
  }

  public removeConnection(id: string) {
    this.stopPolling(id);
    const conn = this.connections.get(id);
    if (conn) {
      logger.info('MasterManager', `Removing master connection instance: ${id}`);
      conn.disconnect();
      this.connections.delete(id);
    }
  }

  public disconnectAll() {
    this.pollingTasks.forEach(timer => clearInterval(timer));
    this.pollingTasks.clear();
    this.connections.forEach((conn, id) => {
      conn.disconnect();
    });
    this.connections.clear();
  }
}

export const masterManager = new MasterManager();
