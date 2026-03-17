import { SlaveData, ErrorConfig, GlobalConfig, ProtocolType, RTUConfig, FullConfig, AssetTemplate } from '../../src/types/modbus';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'modbus_state.json');
const CONFIG_FILE = path.join(DATA_DIR, 'system_config.json');

export class SlaveManager {
  private slaves: Map<number, SlaveData> = new Map();
  private templates: AssetTemplate[] = [];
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
    stress: { enabled: false, jitterType: 'uniform', jitterMin: 0, jitterMax: 500, disconnectChance: 0, packetLossChance: 0, fragmentationChance: 0, burstLossSize: 0, burstLossFrequency: 0 },
    presets: []
  };

  private saveTimeout: NodeJS.Timeout | null = null;
  private saveConfigTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.ensureDataDir();
    this.loadConfig();
    this.load();
    if (this.slaves.size === 0) {
      this.createSlave(1, "默认从站");
    }
  }

  private ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadConfig() {
    try {
      if (fs.existsSync(CONFIG_FILE)) {
        const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
        const parsed = JSON.parse(data);
        if (parsed) this.config = parsed;
        console.log(`[SlaveManager] 成功从 ${CONFIG_FILE} 加载系统配置`);
      }
    } catch (error) {
      console.error('[SlaveManager] 加载系统配置失败:', error);
    }
  }

  private saveConfig() {
    if (this.saveConfigTimeout) clearTimeout(this.saveConfigTimeout);
    this.saveConfigTimeout = setTimeout(() => {
      try {
        const data = JSON.stringify(this.config, null, 2);
        fs.writeFileSync(CONFIG_FILE, data, 'utf-8');
      } catch (error) {
        console.error('[SlaveManager] 保存系统配置失败:', error);
      }
    }, 1000);
  }

  private load() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(data);
        // 兼容旧版本：如果 modbus_state.json 中包含 global，且 system_config.json 不存在，则迁移配置
        if (parsed.global && !fs.existsSync(CONFIG_FILE)) {
          this.config = parsed.global;
          this.saveConfig();
        }
        if (parsed.templates) this.templates = parsed.templates;
        if (parsed.slaves) {
          this.slaves.clear();
          parsed.slaves.forEach((slave: SlaveData) => {
            if (!slave.tags) slave.tags = [];
            if (!slave.snapshots) slave.snapshots = [];
            if (!slave.watchlist) slave.watchlist = [];
            this.slaves.set(slave.unitId, slave);
          });
        }
        console.log(`[SlaveManager] 成功从 ${DATA_FILE} 加载状态`);
      }
    } catch (error) {
      console.error('[SlaveManager] 加载持久化数据失败:', error);
    }
  }

  public save() {
    // 使用防抖避免频繁写入
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      try {
        const data = JSON.stringify({
          slaves: this.getAllSlaves(),
          templates: this.templates,
          version: '1.0.0'
        }, null, 2);
        fs.writeFileSync(DATA_FILE, data, 'utf-8');
        // console.log(`[SlaveManager] 状态已保存至 ${DATA_FILE}`);
      } catch (error) {
        console.error('[SlaveManager] 保存持久化数据失败:', error);
      }
    }, 1000); // 1秒防抖
  }

  public getFullConfig(): FullConfig {
    return {
      global: this.config,
      slaves: this.getAllSlaves(),
      templates: this.templates,
      version: '1.0.0'
    };
  }

  public setFullConfig(fullConfig: FullConfig) {
    if (fullConfig.global) {
      this.config = fullConfig.global;
      this.saveConfig();
    }
    if (fullConfig.templates) {
      this.templates = fullConfig.templates;
    }
    if (fullConfig.slaves) {
      this.slaves.clear();
      fullConfig.slaves.forEach(slave => {
        if (!slave.tags) slave.tags = [];
        this.slaves.set(slave.unitId, slave);
      });
    }
    this.save();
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
      ],
      tags: [],
      snapshots: [],
      watchlist: []
    };
    this.slaves.set(unitId, slave);
    this.save();
    return slave;
  }

  public removeSlave(unitId: number) {
    this.slaves.delete(unitId);
    this.save();
  }

  public updateRegister(unitId: number, type: string, address: number, value: number) {
    const slave = this.slaves.get(unitId);
    if (!slave) return;

    if (type === 'holding') {
      (slave.holdingRegisters as number[])[address] = value;
    } else if (type === 'input') {
      (slave.inputRegisters as number[])[address] = value;
    } else if (type === 'coil') {
      (slave.coils as number[])[address] = value ? 1 : 0;
    } else if (type === 'discrete') {
      (slave.discreteInputs as number[])[address] = value ? 1 : 0;
    }
    this.save();
  }

  public batchUpdateRegisters(unitId: number, type: string, startAddress: number, endAddress: number, value: number) {
    const slave = this.slaves.get(unitId);
    if (!slave) return;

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
    this.save();
  }

  public toggleSimulation(unitId: number, running: boolean) {
    const slave = this.slaves.get(unitId);
    if (slave) {
      slave.simulationRunning = running;
      this.save();
    }
  }

  public updateRules(unitId: number, rules: any[]) {
    const slave = this.slaves.get(unitId);
    if (slave) {
      slave.simulationRules = rules;
      this.save();
    }
  }

  public updateTags(unitId: number, tags: any[]) {
    const slave = this.slaves.get(unitId);
    if (slave) {
      slave.tags = tags;
      this.save();
    }
  }

  public updateWatchlist(unitId: number, watchlist: any[]) {
    const slave = this.slaves.get(unitId);
    if (slave) {
      slave.watchlist = watchlist;
      this.save();
    }
  }

  public createSnapshot(unitId: number, name: string) {
    const slave = this.slaves.get(unitId);
    if (!slave) return;

    const snapshot = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      timestamp: new Date().toISOString(),
      holdingRegisters: [...slave.holdingRegisters],
      inputRegisters: [...slave.inputRegisters],
      coils: [...slave.coils],
      discreteInputs: [...slave.discreteInputs]
    };

    if (!slave.snapshots) slave.snapshots = [];
    slave.snapshots.push(snapshot);
    this.save();
    return snapshot;
  }

  public applySnapshot(unitId: number, snapshotId: string) {
    const slave = this.slaves.get(unitId);
    if (!slave || !slave.snapshots) return;

    const snapshot = slave.snapshots.find(s => s.id === snapshotId);
    if (!snapshot) return;

    slave.holdingRegisters = [...snapshot.holdingRegisters];
    slave.inputRegisters = [...snapshot.inputRegisters];
    slave.coils = [...snapshot.coils];
    slave.discreteInputs = [...snapshot.discreteInputs];
    
    this.save();
  }

  public deleteSnapshot(unitId: number, snapshotId: string) {
    const slave = this.slaves.get(unitId);
    if (!slave || !slave.snapshots) return;

    slave.snapshots = slave.snapshots.filter(s => s.id !== snapshotId);
    this.save();
  }

  public getSlave(unitId: number) {
    return this.slaves.get(unitId);
  }

  public getTemplates(): AssetTemplate[] {
    return this.templates;
  }

  public updateTemplates(templates: AssetTemplate[]) {
    this.templates = templates;
    this.save();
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
    if (newConfig.presets) {
      this.config.presets = newConfig.presets;
    }
    if (newConfig.rtu) {
      Object.assign(this.config.rtu, newConfig.rtu);
    }
    if (newConfig.protocol) this.config.protocol = newConfig.protocol;
    if (newConfig.tcpPort) this.config.tcpPort = newConfig.tcpPort;
    this.saveConfig();
  }

  // Legacy support for existing code
  public getErrorConfig() {
    return this.config.error;
  }

  public updateErrorConfig(config: Partial<ErrorConfig>) {
    Object.assign(this.config.error, config);
    this.saveConfig();
  }

  public updateStressConfig(config: any) {
    Object.assign(this.config.stress, config);
    this.saveConfig();
  }
}

export const slaveManager = new SlaveManager();
