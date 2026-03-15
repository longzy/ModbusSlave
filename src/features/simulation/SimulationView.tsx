import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Plus, Trash2, Zap, Code2, AlertTriangle, Terminal, Activity } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import { SlaveData, SimulationRule } from '../../types/modbus';
import { ScriptLogEntry } from '../../hooks/useModbusSocket';
import Editor, { useMonaco } from '@monaco-editor/react';
import { useTheme } from '../../hooks/useTheme';

interface SimulationViewProps {
  slave: SlaveData;
  scriptLogs?: ScriptLogEntry[];
  onClearLogs?: () => void;
  onToggle: (running: boolean) => void;
  onUpdateRules: (rules: SimulationRule[]) => void;
}

export const SimulationView = ({ slave, scriptLogs = [], onClearLogs, onToggle, onUpdateRules }: SimulationViewProps) => {
  const [newRule, setNewRule] = useState<Partial<SimulationRule>>({ type: 'increment', address: 0, step: 1 });
  const monaco = useMonaco();
  const logsContainerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (monaco) {
      // @ts-ignore
      monaco.languages.typescript.javascriptDefaults.addExtraLib(`
        /** 保持寄存器 (Holding Registers) 数组 */
        declare var H: number[];
        /** 输入寄存器 (Input Registers) 数组 */
        declare var I: number[];
        /** 线圈 (Coils) 数组 */
        declare var C: number[];
        /** 离散输入 (Discrete Inputs) 数组 */
        declare var D: number[];
        declare var console: {
          log(...data: any[]): void;
        };
      `, 'modbus.d.ts');
    }
  }, [monaco]);

  const slaveLogs = scriptLogs.filter(log => log.slaveId === slave.unitId);

  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [slaveLogs]);

  const addRule = () => {
    const rule: SimulationRule = {
      id: Math.random().toString(36).substr(2, 9),
      type: newRule.type as any,
      address: newRule.address || 0,
      step: newRule.step ?? 1,
      min: newRule.min ?? 0,
      max: newRule.max ?? 100,
      frequency: newRule.frequency ?? 1,
      amplitude: newRule.amplitude ?? 100,
      offset: newRule.offset ?? 0,
      script: newRule.script ?? '',
      exceptionCode: newRule.exceptionCode ?? 0x03,
      probability: newRule.probability ?? 100,
    };
    onUpdateRules([...slave.simulationRules, rule]);
  };

  const removeRule = (id: string) => {
    onUpdateRules(slave.simulationRules.filter(r => r.id !== id));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">仿真引擎: {slave.name}</h2>
          <p className="text-muted-foreground mt-1">为单元 ID {slave.unitId} 配置动态数据逻辑。</p>
        </div>
        <button
          onClick={() => onToggle(!slave.simulationRunning)}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
            slave.simulationRunning 
              ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20' 
              : 'bg-emerald-500 hover:bg-emerald-600 text-black shadow-lg shadow-emerald-500/20'
          }`}
        >
          {slave.simulationRunning ? <Pause size={20} /> : <Play size={20} />}
          {slave.simulationRunning ? '停止引擎' : '启动引擎'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card title="添加新规则" subtitle="定义数据行为">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">规则类型</label>
                <select 
                  value={newRule.type}
                  onChange={(e) => {
                    const type = e.target.value as any;
                    const defaults: Partial<SimulationRule> = { type, address: newRule.address || 0 };
                    if (type === 'increment') defaults.step = 1;
                    if (type === 'random') { defaults.min = 0; defaults.max = 100; }
                    if (type === 'sine') { defaults.frequency = 1; defaults.amplitude = 100; defaults.offset = 0; }
                    if (type === 'exception') { defaults.exceptionCode = 0x03; defaults.probability = 100; }
                    if (type === 'script') { defaults.script = 'if (H[0] > 100) H[1] = 1;'; }
                    setNewRule(defaults);
                  }}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-foreground"
                >
                  <option value="increment">自动递增</option>
                  <option value="random">随机范围</option>
                  <option value="sine">正弦波</option>
                  <option value="script">脚本逻辑 (JS)</option>
                  <option value="exception">异常注入 (Error)</option>
                </select>
              </div>
              
              {newRule.type !== 'script' && (
                <div>
                  <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">目标地址</label>
                  <input 
                    type="number"
                    value={newRule.address ?? 0}
                    onChange={(e) => setNewRule({...newRule, address: parseInt(e.target.value) || 0})}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                  />
                </div>
              )}
              
              {newRule.type === 'increment' && (
                <div>
                  <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">步长</label>
                  <input 
                    type="number"
                    value={newRule.step ?? 1}
                    onChange={(e) => setNewRule({...newRule, step: parseInt(e.target.value) || 0})}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                  />
                </div>
              )}

              {newRule.type === 'random' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">最小值</label>
                    <input 
                      type="number"
                      value={newRule.min ?? 0}
                      onChange={(e) => setNewRule({...newRule, min: parseInt(e.target.value) || 0})}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">最大值</label>
                    <input 
                      type="number"
                      value={newRule.max ?? 100}
                      onChange={(e) => setNewRule({...newRule, max: parseInt(e.target.value) || 0})}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                    />
                  </div>
                </div>
              )}

              {newRule.type === 'sine' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">频率 (Hz)</label>
                      <input 
                        type="number"
                        step="0.1"
                        value={newRule.frequency ?? 1}
                        onChange={(e) => setNewRule({...newRule, frequency: parseFloat(e.target.value) || 0})}
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">振幅</label>
                      <input 
                        type="number"
                        value={newRule.amplitude ?? 100}
                        onChange={(e) => setNewRule({...newRule, amplitude: parseInt(e.target.value) || 0})}
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">偏移量</label>
                    <input 
                      type="number"
                      value={newRule.offset ?? 0}
                      onChange={(e) => setNewRule({...newRule, offset: parseInt(e.target.value) || 0})}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                    />
                  </div>
                </div>
              )}

              {newRule.type === 'script' && (
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">JavaScript 代码</label>
                  <div className="text-[10px] text-muted-foreground mb-2 leading-relaxed">
                    可用变量: <code className="text-emerald-400 bg-emerald-400/10 px-1 rounded">H</code>(保持寄存器), <code className="text-emerald-400 bg-emerald-400/10 px-1 rounded">I</code>(输入寄存器), <code className="text-emerald-400 bg-emerald-400/10 px-1 rounded">C</code>(线圈), <code className="text-emerald-400 bg-emerald-400/10 px-1 rounded">D</code>(离散输入), <code className="text-emerald-400 bg-emerald-400/10 px-1 rounded">slaveManager</code>(从站管理器)。<br/>
                    示例: <code className="text-muted-foreground">if (H[0] &gt; 100) H[1] = 1;</code><br/>
                    联动: <code className="text-muted-foreground">const s2 = slaveManager.getSlave(2); if(s2) H[2] = s2.holdingRegisters[0];</code>
                  </div>
                  <div className="h-48 border border-border rounded-lg overflow-hidden">
                    <Editor
                      height="100%"
                      defaultLanguage="javascript"
                      theme={theme === 'dark' ? 'vs-dark' : 'light'}
                      value={newRule.script || ''}
                      onChange={(value) => setNewRule({...newRule, script: value || ''})}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 12,
                        lineNumbers: 'off',
                        scrollBeyondLastLine: false,
                        wordWrap: 'on',
                        padding: { top: 8, bottom: 8 },
                      }}
                    />
                  </div>
                </div>
              )}

              {newRule.type === 'exception' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">异常码 (Hex)</label>
                    <select 
                      value={newRule.exceptionCode ?? 0x03}
                      onChange={(e) => setNewRule({...newRule, exceptionCode: parseInt(e.target.value)})}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                    >
                      <option value={0x01}>0x01 - 非法功能码</option>
                      <option value={0x02}>0x02 - 非法数据地址</option>
                      <option value={0x03}>0x03 - 非法数据值</option>
                      <option value={0x04}>0x04 - 从站设备故障</option>
                      <option value={0x0B}>0x0B - 网关目标设备响应失败</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">触发概率 (0-100%)</label>
                    <input 
                      type="number"
                      min="0"
                      max="100"
                      value={newRule.probability ?? 100}
                      onChange={(e) => setNewRule({...newRule, probability: parseInt(e.target.value) || 0})}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none text-foreground"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={addRule}
                className="w-full bg-foreground hover:bg-foreground/90 text-background font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-4"
              >
                <Plus size={18} />
                添加规则
              </button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card title="激活规则" subtitle="正在运行的逻辑列表">
            <div className="space-y-3">
              {slave.simulationRules.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-border rounded-2xl text-muted-foreground">
                  <Zap size={32} className="mx-auto mb-3 opacity-20" />
                  <p>暂无激活的仿真规则。</p>
                </div>
              ) : (
                slave.simulationRules.map(rule => (
                  <div key={rule.id} className="flex items-center justify-between p-4 bg-card/50 border border-border rounded-xl group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                        {rule.type === 'increment' && <Plus size={18} />}
                        {rule.type === 'random' && <Zap size={18} />}
                        {rule.type === 'sine' && <Activity size={18} />}
                        {rule.type === 'script' && <Code2 size={18} />}
                        {rule.type === 'exception' && <AlertTriangle size={18} className="text-red-400" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-foreground uppercase text-xs">
                            {rule.type === 'increment' ? '自动递增' : rule.type === 'random' ? '随机范围' : rule.type === 'sine' ? '正弦波' : rule.type === 'script' ? '脚本逻辑' : '异常注入'}
                          </span>
                          {rule.type !== 'script' && (
                            <>
                              <span className="text-muted-foreground text-xs">@</span>
                              <span className="font-mono text-emerald-500 text-xs">地址:{rule.address}</span>
                            </>
                          )}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 truncate max-w-md">
                          {rule.type === 'increment' && `步长: ${rule.step}`}
                          {rule.type === 'random' && `范围: ${rule.min} - ${rule.max}`}
                          {rule.type === 'sine' && `频率: ${rule.frequency}Hz, 振幅: ${rule.amplitude}, 偏移: ${rule.offset}`}
                          {rule.type === 'script' && <span className="font-mono text-emerald-500/70">{rule.script}</span>}
                          {rule.type === 'exception' && `异常码: 0x${rule.exceptionCode?.toString(16).toUpperCase().padStart(2, '0')}, 概率: ${rule.probability}%`}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeRule(rule.id)}
                      className="p-2 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>

          <div className="mt-6 bg-background rounded-xl border border-border overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-emerald-500" />
                <span className="text-xs font-bold text-foreground">终端控制台</span>
              </div>
              <button 
                onClick={onClearLogs}
                className="text-xs text-muted-foreground hover:text-red-400 transition-colors flex items-center gap-1"
              >
                <Trash2 size={12} />
                清空日志
              </button>
            </div>
            <div 
              ref={logsContainerRef}
              className="h-64 overflow-y-auto font-mono text-xs p-3 bg-background text-emerald-500 space-y-1 custom-scrollbar"
            >
              {slaveLogs.length === 0 ? (
                <div className="text-muted-foreground italic">等待日志输出...</div>
              ) : (
                slaveLogs.map((log, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="text-muted-foreground shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <span className="text-emerald-400 break-all">{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
