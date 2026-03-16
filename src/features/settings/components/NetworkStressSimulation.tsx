import React from 'react';
import { Activity } from 'lucide-react';
import { Card } from '../../../components/ui/Layout';
import { Tooltip } from '../../../components/ui/Tooltip';
import { GlobalConfig } from '../../../types/modbus';

interface NetworkStressSimulationProps {
  config: GlobalConfig;
  onUpdateConfig: (config: Partial<GlobalConfig>) => void;
}

export const NetworkStressSimulation = ({ config, onUpdateConfig }: NetworkStressSimulationProps) => (
  <Card 
    title="网络压力仿真" 
    subtitle="网络抖动与断开模拟"
    action={
      <button
        onClick={() => onUpdateConfig({ stress: { ...config.stress, enabled: !config.stress.enabled } })}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
          config.stress.enabled 
            ? 'bg-amber-500/10 border-amber-500 text-amber-500' 
            : 'bg-muted border-border text-muted-foreground'
        }`}
      >
        <Activity size={14} />
        {config.stress.enabled ? '已启用' : '已禁用'}
      </button>
    }
  >
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-4 bg-card/50 border border-border rounded-xl shadow-sm">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-3 tracking-wider">预设场景 (Presets)</label>
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <input 
                type="text"
                id="preset-name"
                placeholder="新预设名称"
                className="flex-1 min-w-0 bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
              />
              <button 
                onClick={() => {
                  const name = (document.getElementById('preset-name') as HTMLInputElement).value;
                  if (name) {
                    onUpdateConfig({ presets: [...(config.presets || []), { id: Math.random().toString(36).substr(2, 9), name, config: config.stress }] });
                    (document.getElementById('preset-name') as HTMLInputElement).value = '';
                  }
                }}
                className="bg-amber-500 text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-amber-400 active:scale-95 transition-all whitespace-nowrap"
              >
                保存预设
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(config.presets || []).length === 0 && <p className="text-[10px] text-muted-foreground italic">暂无预设</p>}
              {(config.presets || []).map(preset => (
                <div key={preset.id} className="flex items-center gap-1 bg-muted/50 hover:bg-muted border border-border rounded-lg px-2 py-1 text-xs transition-colors">
                  <button onClick={() => onUpdateConfig({ stress: preset.config })} className="hover:text-amber-500 transition-colors">{preset.name}</button>
                  <button onClick={() => onUpdateConfig({ presets: config.presets.filter(p => p.id !== preset.id) })} className="text-muted-foreground hover:text-red-500 ml-1">×</button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-1">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-2 tracking-wider flex items-center gap-1.5">
              抖动类型 
              <Tooltip content="模拟网络延迟的波动方式。均匀分布：在最小值和最大值之间随机波动；正弦震荡：模拟周期性的网络拥塞。" />
            </label>
            <select 
              value={config.stress.jitterType}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterType: e.target.value as any } })}
              className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition-all appearance-none cursor-pointer"
              style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'currentColor\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
            >
              <option value="uniform">均匀分布 (Uniform)</option>
              <option value="oscillating">正弦震荡 (Oscillating)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="col-span-1 sm:col-span-2">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-2 tracking-wider flex items-center gap-1.5">
              响应抖动 (ms) 
              <Tooltip content="模拟网络延迟波动。典型工业以太网干扰，建议设置抖动为 10-50ms。" />
            </label>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <input 
                  type="number"
                  value={config.stress.jitterMin}
                  onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterMin: parseInt(e.target.value) || 0 } })}
                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
                  placeholder="Min"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-muted-foreground uppercase font-bold">Min</span>
              </div>
              <span className="text-muted-foreground font-light">至</span>
              <div className="relative flex-1">
                <input 
                  type="number"
                  value={config.stress.jitterMax}
                  onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterMax: parseInt(e.target.value) || 0 } })}
                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
                  placeholder="Max"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-muted-foreground uppercase font-bold">Max</span>
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">随机断开概率 (%)</label>
            <input 
              type="number"
              min="0" max="100"
              value={config.stress.disconnectChance}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, disconnectChance: parseInt(e.target.value) || 0 } })}
              className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">丢包率 (%)</label>
            <input 
              type="number"
              min="0" max="100"
              value={config.stress.packetLossChance ?? 0}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, packetLossChance: parseInt(e.target.value) || 0 } })}
              className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">突发丢包大小</label>
            <input 
              type="number"
              min="0" max="10"
              value={config.stress.burstLossSize ?? 0}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, burstLossSize: parseInt(e.target.value) || 0 } })}
              className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">突发丢包频率 (%)</label>
            <input 
              type="number"
              min="0" max="100"
              value={config.stress.burstLossFrequency ?? 0}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, burstLossFrequency: parseInt(e.target.value) || 0 } })}
              className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
            />
          </div>
          <div className="col-span-1 sm:col-span-2 space-y-1.5">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              粘包/断包概率 (%) 
              <Tooltip content="模拟 TCP 粘包或分包现象。建议设置为 5-10% 进行协议鲁棒性测试。" />
            </label>
            <input 
              type="number"
              min="0" max="100"
              value={config.stress.fragmentationChance ?? 0}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, fragmentationChance: parseInt(e.target.value) || 0 } })}
              className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
            />
          </div>
        </div>
      </div>
    </div>
  </Card>
);
