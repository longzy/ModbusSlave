import React from 'react';
import { Activity } from 'lucide-react';
import { Card, Button, Input, Select } from '../../../components/ui';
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
              <Input 
                type="text"
                id="preset-name"
                placeholder="新预设名称"
                className="flex-1 min-w-0"
              />
              <Button 
                variant="secondary"
                onClick={() => {
                  const name = (document.getElementById('preset-name') as HTMLInputElement).value;
                  if (name) {
                    onUpdateConfig({ presets: [...(config.presets || []), { id: Math.random().toString(36).substr(2, 9), name, config: config.stress }] });
                    (document.getElementById('preset-name') as HTMLInputElement).value = '';
                  }
                }}
              >
                保存预设
              </Button>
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
            <Select 
              label="抖动类型"
              value={config.stress.jitterType}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterType: e.target.value as any } })}
            >
              <option value="uniform">均匀分布 (Uniform)</option>
              <option value="oscillating">正弦震荡 (Oscillating)</option>
            </Select>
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
                <Input 
                  type="number"
                  value={config.stress.jitterMin}
                  onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterMin: parseInt(e.target.value) || 0 } })}
                  placeholder="Min"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-muted-foreground uppercase font-bold">Min</span>
              </div>
              <span className="text-muted-foreground font-light">至</span>
              <div className="relative flex-1">
                <Input 
                  type="number"
                  value={config.stress.jitterMax}
                  onChange={(e) => onUpdateConfig({ stress: { ...config.stress, jitterMax: parseInt(e.target.value) || 0 } })}
                  placeholder="Max"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-muted-foreground uppercase font-bold">Max</span>
              </div>
            </div>
          </div>
          <Input 
            label="随机断开概率 (%)"
            type="number"
            min="0" max="100"
            value={config.stress.disconnectChance}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, disconnectChance: parseInt(e.target.value) || 0 } })}
          />
          <Input 
            label="丢包率 (%)"
            type="number"
            min="0" max="100"
            value={config.stress.packetLossChance ?? 0}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, packetLossChance: parseInt(e.target.value) || 0 } })}
          />
          <Input 
            label="突发丢包大小"
            type="number"
            min="0" max="10"
            value={config.stress.burstLossSize ?? 0}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, burstLossSize: parseInt(e.target.value) || 0 } })}
          />
          <Input 
            label="突发丢包频率 (%)"
            type="number"
            min="0" max="100"
            value={config.stress.burstLossFrequency ?? 0}
            onChange={(e) => onUpdateConfig({ stress: { ...config.stress, burstLossFrequency: parseInt(e.target.value) || 0 } })}
          />
          <div className="col-span-1 sm:col-span-2">
            <Input 
              label="粘包/断包概率 (%)"
              type="number"
              min="0" max="100"
              value={config.stress.fragmentationChance ?? 0}
              onChange={(e) => onUpdateConfig({ stress: { ...config.stress, fragmentationChance: parseInt(e.target.value) || 0 } })}
            />
          </div>
        </div>
      </div>
    </div>
  </Card>
);

