import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Card } from '../../../components/ui/Layout';
import { GlobalConfig } from '../../../types/modbus';

interface ErrorSimulationProps {
  config: GlobalConfig;
  onUpdateConfig: (config: Partial<GlobalConfig>) => void;
}

export const ErrorSimulation = ({ config, onUpdateConfig }: ErrorSimulationProps) => (
  <Card 
    title="错误仿真" 
    subtitle="负面测试 (全局生效)"
    action={
      <button
        onClick={() => onUpdateConfig({ error: { ...config.error, enabled: !config.error.enabled } })}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
          config.error.enabled 
            ? 'bg-red-500/10 border-red-500 text-red-500' 
            : 'bg-muted border-border text-muted-foreground'
        }`}
      >
        <ShieldAlert size={14} />
        {config.error.enabled ? '已启用' : '已禁用'}
      </button>
    }
  >
    <div className="space-y-6">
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
      <p className="text-[10px] text-muted-foreground italic">
        * 开启后，网关将拦截所有请求并返回指定的 Modbus 异常响应。
      </p>
    </div>
  </Card>
);
