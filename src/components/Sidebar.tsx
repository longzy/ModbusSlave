import React from 'react';
import { LayoutDashboard, Database, Zap, Settings, History, BookOpen, LayoutTemplate, Sun, Moon, Network, Code2 } from 'lucide-react';
import { SidebarItem } from './ui/Layout';
import { SlaveSelector } from '../features/slaves/SlaveSelector';
import { SlaveData } from '../types/modbus';

interface SidebarProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  slaves: SlaveData[];
  selectedUnitId: number;
  onSelectSlave: (id: number) => void;
  onAddSlave: () => void;
  onRemoveSlave: (id: number) => void;
}

export const Sidebar = ({
  theme,
  toggleTheme,
  slaves,
  selectedUnitId,
  onSelectSlave,
  onAddSlave,
  onRemoveSlave
}: SidebarProps) => {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border p-4 flex flex-col gap-6 z-20 transition-colors duration-300">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Zap className="text-black fill-black" size={24} />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tighter leading-none">MODBUS</h1>
            <p className="text-[10px] font-bold text-muted-foreground tracking-[0.2em] mt-1 uppercase">从站仿真器</p>
          </div>
        </div>
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          title={theme === 'light' ? '切换到暗色模式' : '切换到亮色模式'}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </div>

      <nav className="space-y-1">
        <SidebarItem icon={LayoutDashboard} label="仪表盘" to="/dashboard" />
        <SidebarItem icon={Database} label="数据存储" to="/datastore" />
        <SidebarItem icon={Zap} label="动态仿真" to="/simulation" />
        <SidebarItem icon={LayoutTemplate} label="资产模板" to="/templates" />
        <SidebarItem icon={History} label="系统日志" to="/logs" />
        <SidebarItem icon={Code2} label="API 控制台" to="/api-console" />
        <SidebarItem icon={Settings} label="系统设置" to="/settings" />
        <SidebarItem icon={BookOpen} label="使用帮助" to="/help" />
      </nav>

      <div className="mt-auto pt-2 border-t border-border flex flex-col gap-2">
        <SidebarItem icon={Network} label="Modbus 主站" to="/master" />
        <div className="h-px bg-border" />
        <SlaveSelector 
          slaves={slaves} 
          selectedUnitId={selectedUnitId}
          onSelect={onSelectSlave}
          onAdd={onAddSlave}
          onRemove={onRemoveSlave}
        />
      </div>
    </aside>
  );
};
