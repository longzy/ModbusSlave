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
  <Card title="网络压力仿真" subtitle="网络抖动与断开模拟">
    <div className="space-y-6">
      <div className="p-4 bg-card/50 border border-border rounded-xl">
        <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-2">预设场景 (Presets)</label>
        <div className="flex gap-2 mb-3">
          <input 
            type="text"
            id="preset-name"
            placeholder="新预设名称"
            className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none"
          />
          <button 
            onClick={() => {
              const name = (document.getElementById('preset-name') as HTMLInputElement).value;
              if (name) {
                onUpdateConfig({ presets: [...(config.presets || []), { id: Math.random().toString(36).substr(2, 9), name, config: config.stress }] });
                (document.getElementById('preset-name') as HTMLInputElement).value = '';
              }
            }}
            className="bg-amber-500 text-black px-3 py-2 rounded-lg text-sm font-bold hover:bg-amber-400"
          >
            保存
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(config.presets || []).map(preset => (
            <div key={preset.id} className="flex items-center gap-1 bg-muted rounded-lg px-2 py-1 text-xs">
              <button onClick={() => onUpdateConfig({ stress: preset.config })} className="hover:text-amber-500">{preset.name}</button>
              <button onClick={() => onUpdateConfig({ presets: config.presets.filter(p => p.id !== preset.id) })} className="text-muted-foreground hover:text-red-500">×</button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${config.stress.enabled ? 'bg-amber-500 text-black' : 'bg-muted text-muted-foreground'}`}>
            <Activity size={20} />
          </div>
          <div>
            <p className="font-bold text-sm">启用压力模拟</p>
            <p className="text-xs text-muted-foreground">模拟不稳定的网络环境</p>
          </div>
        </div>
        <button
          onClick={() => onUpdateConfig({ stress: { ...config.stress, enabled: !config.stress.enabled } })}
          className={`w-12 h-6 rounded-full transition-all relative ${config.stress.enabled ? 'bg-amber-500' : 'bg-muted'}`}
        >
          <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${config.stress.enabled ? 'right-1' : 'left-1'}`} />
        </button>
      </div>

      <div className="col-span-2">
        <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">抖动类型 <Tooltip content="模拟网络延迟的波动方式。均匀分布：在最小值和最大值之间随机波动；正弦震荡：模拟周期性的网络拥塞。" /></label>
        <select 
          value={config.stress.jitterType}
          onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterType: e.target.value as any } })}
          className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none"
        >
          <option value="uniform">均匀分布 (Uniform)</option>
          <option value="oscillating">正弦震荡 (Oscillating)</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">响应抖动 (ms) <Tooltip content="模拟网络延迟波动。典型工业以太网干扰，建议设置抖动为 10-50ms。" /></label>
          <div className="flex items-center gap-2">
            <input 
              type="number"
              value={config.stress.jitterMin}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterMin: parseInt(e.target.value) || 0 } })}
              className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50"
              placeholder="Min"
            />
            <span className="text-muted-foreground">-</span>
            <input 
              type="number"
              value={config.stress.jitterMax}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterMax: parseInt(e.target.value) || 0 } })}
              className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50"
              placeholder="Max"
            />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">随机断开概率 (%) <Tooltip content="模拟物理链路断开的情况。建议设置为 0.1-1% 进行稳定性测试。" /></label>
          <input 
            type="number"
            min="0" max="100"
            value={config.stress.disconnectChance}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, disconnectChance: parseInt(e.target.value) || 0 } })}
            className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">丢包率 (%) <Tooltip content="模拟网络拥塞导致的丢包。建议设置为 1-5% 模拟弱网环境。" /></label>
          <input 
            type="number"
            min="0" max="100"
            value={config.stress.packetLossChance ?? 0}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, packetLossChance: parseInt(e.target.value) || 0 } })}
            className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">突发丢包大小 (包数) <Tooltip content="模拟连续丢包现象。建议设置为 1-3 个包。" /></label>
          <input 
            type="number"
            min="0" max="10"
            value={config.stress.burstLossSize ?? 0}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, burstLossSize: parseInt(e.target.value) || 0 } })}
            className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">突发丢包频率 (%) <Tooltip content="模拟突发性网络故障的发生概率。" /></label>
          <input 
            type="number"
            min="0" max="100"
            value={config.stress.burstLossFrequency ?? 0}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, burstLossFrequency: parseInt(e.target.value) || 0 } })}
            className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">粘包/断包概率 (%) <Tooltip content="模拟 TCP 粘包或分包现象。建议设置为 5-10% 进行协议鲁棒性测试。" /></label>
          <input 
            type="number"
            min="0" max="100"
            value={config.stress.fragmentationChance ?? 0}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, fragmentationChance: parseInt(e.target.value) || 0 } })}
            className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-amber-500/50"
          />
        </div>
      </div>
    </div>
  </Card>
);
