import { SlaveData, ErrorConfig, GlobalConfig, ProtocolType, RTUConfig, FullConfig } from '../../src/types/modbus';

// Force Git to recognize this file
export class SlaveManager {
  private slaves: Map<number, SlaveData> = new Map();
  private config: GlobalConfig = {
    protocol: 'TCP',
    tcpPort: 5020,
    rtu: {
      path: '/dev/ttyUSB0',
      baudRate: 9600,
      dataBits: 8,
      stopBits: 1,
      parity: 'none'
    },
    error: { enabled: false, errorCode: 0x01 },
    stress: { enabled: false, jitterMin: 0, jitterMax: 500, disconnectChance: 0 }
  };

  constructor() {
    this.createSlave(1, "默认从站");
  }

  public getFullConfig(): FullConfig {
    return {
      global: this.config,
      slaves: this.getAllSlaves(),
      version: '1.0.0'
    };
  }

  public setFullConfig(fullConfig: FullConfig) {
    if (fullConfig.global) {
      this.config = fullConfig.global;
    }
    if (fullConfig.slaves) {
      this.slaves.clear();
      fullConfig.slaves.forEach(slave => {
        this.slaves.set(slave.unitId, slave);
      });
    }
  }

  public createSlave(unitId: number, name: string): SlaveData {
    const slave: SlaveData = {
      id: Math.random().toString(36).substr(2, 9),
      unitId,
      name,
      holdingRegisters: new Array(1000).fill(0),
      inputRegisters: new Array(1000).fill(0),
      coils: new Array(1000).fill(0),
      discreteInputs: new Array(1000).fill(0),
      simulationRunning: false,
      simulationRules: [
        {
          id: Math.random().toString(36).substr(2, 9),
          type: 'increment',
          address: 0,
          step: 1
        }
      ]
    };
    this.slaves.set(unitId, slave);
    return slave;
  }

  public removeSlave(unitId: number) {
    this.slaves.delete(unitId);
  }

  public getSlave(unitId: number) {
    return this.slaves.get(unitId);
  }

  public getAllSlaves(): SlaveData[] {
    return Array.from(this.slaves.values());
  }

  public getConfig(): GlobalConfig {
    return this.config;
  }

  public updateConfig(newConfig: Partial<GlobalConfig>) {
    if (newConfig.error) {
      Object.assign(this.config.error, newConfig.error);
    }
    if (newConfig.stress) {
      Object.assign(this.config.stress, newConfig.stress);
    }
    if (newConfig.rtu) {
      Object.assign(this.config.rtu, newConfig.rtu);
    }
    if (newConfig.protocol) this.config.protocol = newConfig.protocol;
    if (newConfig.tcpPort) this.config.tcpPort = newConfig.tcpPort;
  }

  // Legacy support for existing code
  public getErrorConfig() {
    return this.config.error;
  }

  public updateErrorConfig(config: Partial<ErrorConfig>) {
    Object.assign(this.config.error, config);
  }

  public updateStressConfig(config: any) {
    Object.assign(this.config.stress, config);
  }
}

export const slaveManager = new SlaveManager();
