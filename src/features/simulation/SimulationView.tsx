import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Plus, Trash2, Zap } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import { SlaveData, SimulationRule } from '../../types/modbus';

interface SimulationViewProps {
  slave: SlaveData;
  onToggle: (running: boolean) => void;
  onUpdateRules: (rules: SimulationRule[]) => void;
}

export const SimulationView = ({ slave, onToggle, onUpdateRules }: SimulationViewProps) => {
  const [newRule, setNewRule] = useState<Partial<SimulationRule>>({ type: 'increment', address: 0, step: 1 });

  const addRule = () => {
    const rule: SimulationRule = {
      id: Math.random().toString(36).substr(2, 9),
      type: newRule.type as any,
      address: newRule.address || 0,
      step: newRule.step,
      min: newRule.min,
      max: newRule.max,
      frequency: newRule.frequency,
      amplitude: newRule.amplitude,
      offset: newRule.offset,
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
          <h2 className="text-3xl font-bold tracking-tight">仿真引擎: {slave.name}</h2>
          <p className="text-zinc-500 mt-1">为单元 ID {slave.unitId} 配置动态数据逻辑。</p>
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
        <div className="lg:col-span-1">
          <Card title="添加新规则" subtitle="定义数据行为">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">规则类型</label>
                <select 
                  value={newRule.type}
                  onChange={(e) => setNewRule({...newRule, type: e.target.value as any})}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                >
                  <option value="increment">自动递增</option>
                  <option value="random">随机范围</option>
                  <option value="sine">正弦波</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">目标地址</label>
                <input 
                  type="number"
                  value={newRule.address ?? 0}
                  onChange={(e) => setNewRule({...newRule, address: parseInt(e.target.value) || 0})}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              
              {newRule.type === 'increment' && (
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">步长</label>
                  <input 
                    type="number"
                    value={newRule.step ?? 1}
                    onChange={(e) => setNewRule({...newRule, step: parseInt(e.target.value) || 0})}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none"
                  />
                </div>
              )}

              {newRule.type === 'random' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">最小值</label>
                    <input 
                      type="number"
                      value={newRule.min ?? 0}
                      onChange={(e) => setNewRule({...newRule, min: parseInt(e.target.value) || 0})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">最大值</label>
                    <input 
                      type="number"
                      value={newRule.max ?? 100}
                      onChange={(e) => setNewRule({...newRule, max: parseInt(e.target.value) || 0})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {newRule.type === 'sine' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">频率 (Hz)</label>
                      <input 
                        type="number"
                        step="0.1"
                        value={newRule.frequency ?? 1}
                        onChange={(e) => setNewRule({...newRule, frequency: parseFloat(e.target.value) || 0})}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">振幅</label>
                      <input 
                        type="number"
                        value={newRule.amplitude ?? 100}
                        onChange={(e) => setNewRule({...newRule, amplitude: parseInt(e.target.value) || 0})}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">偏移量</label>
                    <input 
                      type="number"
                      value={newRule.offset ?? 0}
                      onChange={(e) => setNewRule({...newRule, offset: parseInt(e.target.value) || 0})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={addRule}
                className="w-full bg-zinc-100 hover:bg-white text-black font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-4"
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
                <div className="text-center py-12 border-2 border-dashed border-zinc-800 rounded-2xl text-zinc-600">
                  <Zap size={32} className="mx-auto mb-3 opacity-20" />
                  <p>暂无激活的仿真规则。</p>
                </div>
              ) : (
                slave.simulationRules.map(rule => (
                  <div key={rule.id} className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                        {rule.type === 'increment' && <Plus size={18} />}
                        {rule.type === 'random' && <Zap size={18} />}
                        {rule.type === 'sine' && <Activity size={18} />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-zinc-200 uppercase text-xs">
                            {rule.type === 'increment' ? '自动递增' : rule.type === 'random' ? '随机范围' : '正弦波'}
                          </span>
                          <span className="text-zinc-600 text-xs">@</span>
                          <span className="font-mono text-emerald-500 text-xs">地址:{rule.address}</span>
                        </div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">
                          {rule.type === 'increment' && `步长: ${rule.step}`}
                          {rule.type === 'random' && `范围: ${rule.min} - ${rule.max}`}
                          {rule.type === 'sine' && `频率: ${rule.frequency}Hz, 振幅: ${rule.amplitude}, 偏移: ${rule.offset}`}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeRule(rule.id)}
                      className="p-2 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
};

import { Activity } from 'lucide-react';
