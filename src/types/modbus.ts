export type ProtocolType = 'TCP' | 'RTU';

export interface RTUConfig {
  path: string;
  baudRate: number;
  dataBits: 5 | 6 | 7 | 8;
  stopBits: 1 | 2;
  parity: 'none' | 'even' | 'mark' | 'odd' | 'space';
}

export interface StressConfig {
  enabled: boolean;
  jitterType: 'uniform' | 'oscillating';
  jitterMin: number;
  jitterMax: number;
  disconnectChance: number; // 0-100
  packetLossChance: number; // 0-100
  burstLossSize: number; // 0-10
  burstLossFrequency: number; // 0-100
  fragmentationChance: number; // 0-100
}

export interface Preset {
  id: string;
  name: string;
  config: StressConfig;
}

export interface GlobalConfig {
  protocol: ProtocolType;
  tcpPort: number;
  rtu: RTUConfig;
  error: ErrorConfig;
  stress: StressConfig;
  presets: Preset[];
}

export interface SimulationRule {
  id: string;
  type: 'increment' | 'random' | 'sine' | 'script' | 'exception';
  address: number;
  step?: number;
  min?: number;
  max?: number;
  frequency?: number;
  amplitude?: number;
  offset?: number;
  script?: string;
  exceptionCode?: number;
  probability?: number; // 0-100
}

export interface ScalingConfig {
  enabled: boolean;
  multiplier: number;
  offset: number;
  unit?: string;
  precision?: number;
}

export interface BitLabel {
  bit: number;
  label: string;
  description?: string;
  activeColor?: string;
}

export interface Tag {
  id: string;
  address: number;
  name: string;
  description?: string;
  type: 'holding' | 'input' | 'coil' | 'discrete';
  group?: string;
  scaling?: ScalingConfig;
  bitLabels?: BitLabel[];
}

export interface AssetTemplate {
  id: string;
  name: string;
  description?: string;
  tags: Tag[];
  initialValues: { [key: string]: number };
  createdAt: string;
}

export interface Snapshot {
  id: string;
  name: string;
  timestamp: string;
  holdingRegisters: number[];
  inputRegisters: number[];
  coils: number[];
  discreteInputs: number[];
}

export interface WatchlistItem {
  type: 'holding' | 'input' | 'coil' | 'discrete';
  address: number;
}

export interface SlaveData {
  id: string;
  unitId: number;
  name: string;
  holdingRegisters: number[];
  inputRegisters: number[];
  coils: number[];
  discreteInputs: number[];
  simulationRunning: boolean;
  simulationRules: SimulationRule[];
  tags: Tag[];
  snapshots: Snapshot[];
  watchlist?: WatchlistItem[];
}

export interface ErrorConfig {
  enabled: boolean;
  errorCode: number;
}

export interface FullConfig {
  global: GlobalConfig;
  slaves: SlaveData[];
  templates: AssetTemplate[];
  version: string;
}
