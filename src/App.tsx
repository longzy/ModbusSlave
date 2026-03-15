import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, Database, Zap, Settings, Plus, X, History, BookOpen, Terminal, LayoutTemplate, Sun, Moon, Network, Code2 } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Hooks
import { useModbusSocket } from './hooks/useModbusSocket';
import { ThemeProvider, useTheme } from './hooks/useTheme';

// Components
import { SidebarItem } from './components/ui/Layout';
import { SlaveSelector } from './features/slaves/SlaveSelector';
import { CommStatsBoard } from './components/CommStatsBoard';
import { DashboardView } from './features/dashboard/DashboardView';
import { DataStoreView } from './features/datastore/DataStoreView';
import { SimulationView } from './features/simulation/SimulationView';
import { TemplateManager } from './features/templates/TemplateManager';
import { SettingsView } from './features/settings/SettingsView';
import { LogsView } from './features/logs/LogsView';
import { HelpView } from './features/help/HelpView';
import { MasterView } from './features/master/MasterView';
import { ApiConsoleView } from './features/api-console/ApiConsoleView';

function AppContent() {
  const { socket, slaves, templates, config, errorConfig, logs, scriptLogs, stats, clearScriptLogs } = useModbusSocket();
  const { theme, toggleTheme } = useTheme();
  const [selectedUnitId, setSelectedUnitId] = useState(1);
  const location = useLocation();
  
  // Add Slave Modal State
  const [isAddingSlave, setIsAddingSlave] = useState(false);
  const [newSlaveUnitId, setNewSlaveUnitId] = useState(2);
  const [newSlaveName, setNewSlaveName] = useState('');

  const activeSlave = useMemo(() => 
    slaves.find(s => s.unitId === selectedUnitId) || slaves[0]
  , [slaves, selectedUnitId]);

  if (!activeSlave) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">正在初始化系统...</div>;

  const handleAddSlave = () => {
    socket?.emit('add-slave', { unitId: newSlaveUnitId, name: newSlaveName || `从站 ${newSlaveUnitId}` });
    setIsAddingSlave(false);
    setNewSlaveName('');
    setNewSlaveUnitId(prev => prev + 1);
  };

  const handleApplyTemplate = (unitId: number, templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return;

    // Apply tags to slave
    socket?.emit('update-tags', { unitId, tags: template.tags });

    // Apply initial values if any
    Object.entries(template.initialValues || {}).forEach(([key, value]) => {
      const [type, addressStr] = key.split(':');
      const address = parseInt(addressStr);
      socket?.emit('update-register', { unitId, type, address, value });
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-emerald-500/30 transition-colors duration-300">
      {/* Sidebar */}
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

        <div className="mt-auto pt-6 border-t border-border flex flex-col gap-2">
          <SidebarItem icon={Network} label="Modbus 主站" to="/master" />
          <div className="h-px bg-border my-2" />
          <SlaveSelector 
            slaves={slaves} 
            selectedUnitId={selectedUnitId}
            onSelect={setSelectedUnitId}
            onAdd={() => setIsAddingSlave(true)}
            onRemove={(id) => socket?.emit('remove-slave', id)}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="pl-64 min-h-screen flex flex-col">
        {/* Global Top Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-8 py-4 flex items-center justify-between transition-colors duration-300">
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Server Online</span>
              </div>
              <div className="text-[10px] font-medium text-muted-foreground pl-4">
                {config?.protocol} Server : <span className="font-mono">{config?.protocol === 'TCP' ? config.tcpPort : config?.rtu.path}</span>
              </div>
            </div>
          </div>
          
          <CommStatsBoard stats={stats} />
        </header>

        <div className="max-w-6xl w-full mx-auto p-8 flex-1">
          <AnimatePresence mode="wait">
            <Routes location={location}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <DashboardView slave={activeSlave} config={config} />
                </motion.div>
              } />
              <Route path="/datastore" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <DataStoreView 
                    slave={activeSlave} 
                    onUpdate={(type, address, value) => socket?.emit('update-register', { unitId: selectedUnitId, type, address, value })}
                    onBatchUpdate={(type, startAddress, endAddress, value) => socket?.emit('batch-update-registers', { unitId: selectedUnitId, type, startAddress, endAddress, value })}
                    onUpdateTags={(tags) => socket?.emit('update-tags', { unitId: selectedUnitId, tags })}
                    onSnapshotAction={{
                      create: (name) => socket?.emit('create-snapshot', { unitId: selectedUnitId, name }),
                      apply: (id) => socket?.emit('apply-snapshot', { unitId: selectedUnitId, snapshotId: id }),
                      delete: (id) => socket?.emit('delete-snapshot', { unitId: selectedUnitId, snapshotId: id }),
                    }}
                  />
                </motion.div>
              } />
              <Route path="/simulation" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <SimulationView 
                    slave={activeSlave} 
                    scriptLogs={scriptLogs}
                    onClearLogs={clearScriptLogs}
                    onToggle={(running) => socket?.emit('toggle-simulation', { unitId: selectedUnitId, running })}
                    onUpdateRules={(rules) => socket?.emit('update-rules', { unitId: selectedUnitId, rules })}
                  />
                </motion.div>
              } />
              <Route path="/templates" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <TemplateManager 
                    templates={templates}
                    slaves={slaves}
                    onUpdateTemplates={(updatedTemplates) => socket?.emit('update-templates', updatedTemplates)}
                    onApplyTemplate={handleApplyTemplate}
                  />
                </motion.div>
              } />
              <Route path="/logs" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-[calc(100vh-12rem)]">
                  <LogsView logs={logs} />
                </motion.div>
              } />
              <Route path="/settings" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  {config && (
                    <SettingsView 
                      config={config} 
                      slaves={slaves}
                      templates={templates}
                      onUpdateConfig={(newConfig) => socket?.emit('update-config', newConfig)}
                      onImportConfig={(fullConfig) => socket?.emit('import-config', fullConfig)}
                    />
                  )}
                </motion.div>
              } />
              <Route path="/api-console" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <ApiConsoleView />
                </motion.div>
              } />
              <Route path="/master" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <MasterView />
                </motion.div>
              } />
              <Route path="/help" element={
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <HelpView />
                </motion.div>
              } />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AnimatePresence>
        </div>
      </main>

      {/* Add Slave Modal */}
      <AnimatePresence>
        {isAddingSlave && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setIsAddingSlave(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">添加新从站</h3>
                <button onClick={() => setIsAddingSlave(false)} className="text-muted-foreground hover:text-foreground">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">单元 ID (1-247)</label>
                  <input 
                    type="number" min="1" max="247"
                    value={newSlaveUnitId}
                    onChange={(e) => setNewSlaveUnitId(parseInt(e.target.value))}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">设备名称</label>
                  <input 
                    type="text" placeholder="例如：温度传感器"
                    value={newSlaveName}
                    onChange={(e) => setNewSlaveName(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
                <button 
                  onClick={handleAddSlave}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-bold py-4 rounded-xl transition-all mt-4"
                >
                  创建从站
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </BrowserRouter>
  );
}
