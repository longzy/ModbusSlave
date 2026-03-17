import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Zap, Plus, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Hooks
import { useModbusSocket } from './hooks/useModbusSocket';
import { ThemeProvider, useTheme } from './hooks/useTheme';

// Components
import { Sidebar } from './components/Sidebar';
import { CommIndicator } from './components/CommIndicator';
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
  const { 
    socket, 
    slaves, 
    templates, 
    config, 
    errorConfig, 
    logs, 
    scriptLogs, 
    stats, 
    clients,
    lastActivity,
    clearScriptLogs 
  } = useModbusSocket();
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
      <Sidebar 
        theme={theme}
        toggleTheme={toggleTheme}
        slaves={slaves}
        selectedUnitId={selectedUnitId}
        onSelectSlave={setSelectedUnitId}
        onAddSlave={() => setIsAddingSlave(true)}
        onRemoveSlave={(id) => socket?.emit('remove-slave', id)}
      />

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
          
          <CommIndicator stats={stats} clients={clients} lastActivity={lastActivity} />
        </header>

        <div className="max-w-6xl w-full mx-auto p-8 flex-1">
          <AnimatePresence mode="wait">
            {/* @ts-ignore */}
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={
                <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <DashboardView slave={activeSlave} config={config} />
                </motion.div>
              } />
              <Route path="/datastore" element={
                <motion.div key="datastore" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <DataStoreView 
                    slave={activeSlave} 
                    onUpdate={(type, address, value) => socket?.emit('update-register', { unitId: selectedUnitId, type, address, value })}
                    onBatchUpdate={(type, startAddress, endAddress, value) => socket?.emit('batch-update-registers', { unitId: selectedUnitId, type, startAddress, endAddress, value })}
                    onUpdateTags={(tags) => socket?.emit('update-tags', { unitId: selectedUnitId, tags })}
                    onUpdateWatchlist={(watchlist) => socket?.emit('update-watchlist', { unitId: selectedUnitId, watchlist })}
                    onSnapshotAction={{
                      create: (name) => socket?.emit('create-snapshot', { unitId: selectedUnitId, name }),
                      apply: (id) => socket?.emit('apply-snapshot', { unitId: selectedUnitId, snapshotId: id }),
                      delete: (id) => socket?.emit('delete-snapshot', { unitId: selectedUnitId, snapshotId: id }),
                    }}
                  />
                </motion.div>
              } />
              <Route path="/simulation" element={
                <motion.div key="simulation" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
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
                <motion.div key="templates" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <TemplateManager 
                    templates={templates}
                    slaves={slaves}
                    onUpdateTemplates={(updatedTemplates) => socket?.emit('update-templates', updatedTemplates)}
                    onApplyTemplate={handleApplyTemplate}
                  />
                </motion.div>
              } />
              <Route path="/logs" element={
                <motion.div key="logs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-[calc(100vh-12rem)]">
                  <LogsView logs={logs} />
                </motion.div>
              } />
              <Route path="/settings" element={
                <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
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
                <motion.div key="api-console" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <ApiConsoleView />
                </motion.div>
              } />
              <Route path="/master" element={
                <motion.div key="master" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <MasterView />
                </motion.div>
              } />
              <Route path="/help" element={
                <motion.div key="help" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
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
