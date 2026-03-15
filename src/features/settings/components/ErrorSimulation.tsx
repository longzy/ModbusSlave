import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Card } from '../../../components/ui/Layout';
import { GlobalConfig } from '../../../types/modbus';

interface ErrorSimulationProps {
  config: GlobalConfig;
  onUpdateConfig: (config: Partial<GlobalConfig>) => void;
}

export const ErrorSimulation = ({ config, onUpdateConfig }: ErrorSimulationProps) => (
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
);
