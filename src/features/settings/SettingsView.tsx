import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Info, Cpu, Network, Download, Upload, FileJson, Activity } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import { Tooltip } from '../../components/ui/Tooltip';
import { GlobalConfig, ProtocolType, RTUConfig, FullConfig, SlaveData, AssetTemplate } from '../../types/modbus';

interface SettingsViewProps {
  config: GlobalConfig;
  slaves: SlaveData[];
  templates: AssetTemplate[];
  onUpdateConfig: (config: Partial<GlobalConfig>) => void;
  onImportConfig: (config: FullConfig) => void;
}

export const SettingsView = ({ config, slaves, templates, onUpdateConfig, onImportConfig }: SettingsViewProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProtocolChange = (protocol: ProtocolType) => {
    onUpdateConfig({ protocol });
  };

  const handleRtuChange = (rtuUpdate: Partial<RTUConfig>) => {
    onUpdateConfig({ rtu: { ...config.rtu, ...rtuUpdate } });
  };

  const handleExport = () => {
    const fullConfig: FullConfig = {
      global: config,
      slaves: slaves,
      templates: templates,
      version: '1.0.0'
    };
    const blob = new Blob([JSON.stringify(fullConfig, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `modbus-config-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        onImportConfig(json);
      } catch (err) {
        alert('解析配置文件失败，请确保文件格式正确。');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset for next time
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">系统设置</h2>
          <p className="text-muted-foreground mt-1">Modbus 网关的全局配置。</p>
        </div>
        <div className="flex gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".json" 
            className="hidden" 
          />
          <button
            onClick={handleImportClick}
            className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-xl text-sm font-bold hover:bg-accent transition-all"
          >
            <Upload size={16} /> 导入配置
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-black rounded-xl text-sm font-bold hover:bg-emerald-600 transition-all"
          >
            <Download size={16} /> 导出配置
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card title="通讯协议" subtitle="选择运行模式">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleProtocolChange('TCP')}
              className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all ${
                config.protocol === 'TCP'
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                : 'bg-card border-border text-muted-foreground hover:border-accent'
            }`}
          >
            <Network size={32} />
            <span className="font-bold">Modbus TCP</span>
          </button>
          <button
            onClick={() => handleProtocolChange('RTU')}
            className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all ${
              config.protocol === 'RTU'
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                : 'bg-card border-border text-muted-foreground hover:border-accent'
            }`}
          >
              <Cpu size={32} />
              <span className="font-bold">Modbus RTU</span>
            </button>
          </div>
        </Card>

        {config.protocol === 'TCP' ? (
          <Card title="TCP 配置" subtitle="网络参数">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">监听端口</label>
                <input 
                  type="number"
                  value={config.tcpPort ?? 5020}
                  onChange={(e) => onUpdateConfig({ tcpPort: parseInt(e.target.value) || 0 })}
                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
                <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                  <Info size={10} />
                  默认端口为 5020。
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <Card title="RTU 配置" subtitle="串口参数">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">串口路径</label>
                <input 
                  type="text"
                  value={config.rtu.path ?? ''}
                  onChange={(e) => handleRtuChange({ path: e.target.value })}
                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  placeholder="/dev/ttyUSB0"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">波特率</label>
                <select 
                  value={config.rtu.baudRate}
                  onChange={(e) => handleRtuChange({ baudRate: parseInt(e.target.value) })}
                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none"
                >
                  {[2400, 4800, 9600, 19200, 38400, 57600, 115200].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">校验位</label>
                <select 
                  value={config.rtu.parity}
                  onChange={(e) => handleRtuChange({ parity: e.target.value as any })}
                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="none">None</option>
                  <option value="even">Even</option>
                  <option value="odd">Odd</option>
                </select>
              </div>
            </div>
          </Card>
        )}

        <Card title="错误仿真" subtitle="负面测试 (全局生效)">
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/10 rounded-xl">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${config.error.enabled ? 'bg-red-500 text-white' : 'bg-muted text-muted-foreground'}`}>
                  <ShieldAlert size={20} />
                </div>
                <div>
                  <p className="font-bold text-sm">强制异常响应</p>
                  <p className="text-xs text-muted-foreground">对所有读取请求返回错误码</p>
                </div>
              </div>
              <button
                onClick={() => onUpdateConfig({ error: { ...config.error, enabled: !config.error.enabled } })}
                className={`w-12 h-6 rounded-full transition-all relative ${config.error.enabled ? 'bg-red-500' : 'bg-muted'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${config.error.enabled ? 'right-1' : 'left-1'}`} />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">异常代码</label>
              <select 
                value={config.error.errorCode}
                onChange={(e) => onUpdateConfig({ error: { ...config.error, errorCode: parseInt(e.target.value) } })}
                className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
              >
                <option value={0x01}>0x01 - 非法功能 (Illegal Function)</option>
                <option value={0x02}>0x02 - 非法数据地址 (Illegal Data Address)</option>
                <option value={0x03}>0x03 - 非法数据值 (Illegal Data Value)</option>
                <option value={0x04}>0x04 - 从站设备故障 (Slave Device Failure)</option>
              </select>
            </div>
          </div>
        </Card>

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
      </div>
    </motion.div>
  );
};
