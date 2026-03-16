import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Download, Upload } from 'lucide-react';
import { GlobalConfig, FullConfig, SlaveData, AssetTemplate } from '../../types/modbus';
import { ProtocolSelection } from './components/ProtocolSelection';
import { ProtocolConfig } from './components/ProtocolConfig';
import { ErrorSimulation } from './components/ErrorSimulation';
import { NetworkStressSimulation } from './components/NetworkStressSimulation';

interface SettingsViewProps {
  config: GlobalConfig;
  slaves: SlaveData[];
  templates: AssetTemplate[];
  onUpdateConfig: (config: Partial<GlobalConfig>) => void;
  onImportConfig: (config: FullConfig) => void;
}

export const SettingsView = ({ config, slaves, templates, onUpdateConfig, onImportConfig }: SettingsViewProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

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
          <h2 className="text-2xl font-bold tracking-tight">系统设置</h2>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-8">
          <section className="space-y-6">
            <div className="flex items-center gap-2 px-1">
              <div className="w-1 h-4 bg-emerald-500 rounded-full" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">基础通讯配置</h3>
            </div>
            <ProtocolSelection protocol={config.protocol} onProtocolChange={(protocol) => onUpdateConfig({ protocol })} />
            <ProtocolConfig config={config} onUpdateConfig={onUpdateConfig} />
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-2 px-1">
              <div className="w-1 h-4 bg-red-500 rounded-full" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">异常仿真</h3>
            </div>
            <ErrorSimulation config={config} onUpdateConfig={onUpdateConfig} />
          </section>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-2 px-1">
            <div className="w-1 h-4 bg-amber-500 rounded-full" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">网络压力与稳定性测试</h3>
          </div>
          <NetworkStressSimulation config={config} onUpdateConfig={onUpdateConfig} />
        </div>
      </div>
    </motion.div>
  );
};
