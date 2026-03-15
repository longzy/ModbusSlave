import React from 'react';
import { Info } from 'lucide-react';
import { Card } from '../../../components/ui/Layout';
import { GlobalConfig, RTUConfig } from '../../../types/modbus';

interface ProtocolConfigProps {
  config: GlobalConfig;
  onUpdateConfig: (config: Partial<GlobalConfig>) => void;
}

export const ProtocolConfig = ({ config, onUpdateConfig }: ProtocolConfigProps) => {
  const handleRtuChange = (rtuUpdate: Partial<RTUConfig>) => {
    onUpdateConfig({ rtu: { ...config.rtu, ...rtuUpdate } });
  };

  return config.protocol === 'TCP' ? (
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
  );
};
