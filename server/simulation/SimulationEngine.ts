import { slaveManager } from '../state/SlaveManager';
import { logger } from '../utils/Logger';

// Force Git to recognize this file
export class SimulationEngine {
  private interval: NodeJS.Timeout | null = null;
  private onUpdate: () => void;
  private onLog: (slaveId: number, message: string) => void;

  constructor(onUpdate: () => void, onLog: (slaveId: number, message: string) => void) {
    this.onUpdate = onUpdate;
    this.onLog = onLog;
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
            } else if (rule.type === 'script' && rule.script) {
              try {
                const H = slave.holdingRegisters;
                const I = slave.inputRegisters;
                const C = slave.coils;
                const D = slave.discreteInputs;
                
                const customConsole = {
                  log: (...args: any[]) => {
                    const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
                    this.onLog(slave.unitId, msg);
                  }
                };

                const fn = new Function('H', 'I', 'C', 'D', 'console', rule.script);
                fn(H, I, C, D, customConsole);
                changed = true;
              } catch (err: any) {
                logger.error('SimulationEngine', `Script error on slave ${slave.unitId}: ${err.message}`);
                this.onLog(slave.unitId, `Error: ${err.message}`);
              }
            }
            
            if (rule.type !== 'script' && registers[rule.address] !== oldVal) {
              changed = true;
              logger.debug('SimulationEngine', `Slave ${slave.unitId} Register ${rule.address} updated: ${oldVal} -> ${registers[rule.address]}`);
            }
          });
        }
      });
      if (changed) {
        this.onUpdate();
        slaveManager.save();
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
