import { slaveManager } from '../state/SlaveManager';
import { logger } from '../utils/Logger';

export class SimulationEngine {
  private interval: NodeJS.Timeout | null = null;
  private onUpdate: () => void;

  constructor(onUpdate: () => void) {
    this.onUpdate = onUpdate;
  }

  public start() {
    if (this.interval) return;
    logger.info('SimulationEngine', 'Simulation Engine started');
    this.interval = setInterval(() => {
      let changed = false;
      slaveManager.getAllSlaves().forEach(slave => {
        if (slave.simulationRunning) {
          slave.simulationRules.forEach(rule => {
            const registers = slave.holdingRegisters as number[];
            const oldVal = registers[rule.address];
            if (rule.type === 'increment') {
              const val = registers[rule.address];
              registers[rule.address] = (val + (rule.step || 1)) % 65536;
            } else if (rule.type === 'random') {
              const min = rule.min || 0;
              const max = rule.max || 100;
              registers[rule.address] = Math.floor(Math.random() * (max - min + 1)) + min;
            } else if (rule.type === 'sine') {
              const time = Date.now() / 1000;
              const freq = rule.frequency || 1;
              const amp = rule.amplitude || 100;
              const offset = rule.offset || 0;
              const val = Math.sin(time * freq) * amp + offset;
              registers[rule.address] = Math.floor(Math.max(0, val)) % 65536;
            }
            
            if (registers[rule.address] !== oldVal) {
              changed = true;
              logger.debug('SimulationEngine', `Slave ${slave.unitId} Register ${rule.address} updated: ${oldVal} -> ${registers[rule.address]}`);
            }
          });
        }
      });
      if (changed) {
        this.onUpdate();
      }
    }, 1000);
  }

  public stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      logger.info('SimulationEngine', 'Simulation Engine stopped');
    }
  }
}
