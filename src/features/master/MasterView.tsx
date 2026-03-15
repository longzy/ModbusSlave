import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Zap, Terminal, Power, RefreshCw, Plus, X, Server, Play, Square } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import { useModbusSocket } from '../../hooks/useModbusSocket';

interface MasterTab {
  id: string;
  name: string;
  host: string;
  port: number;
  connected: boolean;
  data: number[];
  error: string | null;
  polling: boolean;
  interval: number;
}

export const MasterView = () => {
  const { socket } = useModbusSocket();
  const [tabs, setTabs] = useState<MasterTab[]>([
    { id: 'default', name: '连接 1', host: '127.0.0.1', port: 5020, connected: false, data: [], error: null, polling: false, interval: 1000 }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('default');

  useEffect(() => {
    if (!socket) return;
    
    const handleStatus = ({ connectionId, connected, error }: any) => {
      setTabs(prev => prev.map(t => {
        if (t.id === connectionId) {
          // If disconnected, ensure polling is turned off
          const isConnected = connected;
          return { ...t, connected: isConnected, error: error || null, polling: isConnected ? t.polling : false };
        }
        return t;
      }));
    };

    const handleReadResult = ({ connectionId, data, error }: any) => {
      setTabs(prev => prev.map(t => t.id === connectionId ? { ...t, data: data || t.data, error: error || null } : t));
    };

    socket.on('master-status', handleStatus);
    socket.on('master-read-result', handleReadResult);

    return () => {
      socket.off('master-status', handleStatus);
      socket.off('master-read-result', handleReadResult);
    };
  }, [socket]);

  const activeTab = tabs.find(t => t.id === activeTabId);

  const updateActiveTab = (updates: Partial<MasterTab>) => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, ...updates } : t));
  };

  const addTab = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newTab: MasterTab = {
      id: newId,
      name: `连接 ${tabs.length + 1}`,
      host: '127.0.0.1',
      port: 5020,
      connected: false,
      data: [],
      error: null,
      polling: false,
      interval: 1000
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newId);
  };

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length === 1) return; // Don't close the last tab
    
    // Tell backend to clean up
    socket?.emit('master-remove', { connectionId: id });
    
    setTabs(prev => {
      const newTabs = prev.filter(t => t.id !== id);
      if (activeTabId === id) {
        setActiveTabId(newTabs[newTabs.length - 1].id);
      }
      return newTabs;
    });
  };

  const connect = () => {
    if (!activeTab) return;
    updateActiveTab({ error: null });
    socket?.emit('master-connect', { connectionId: activeTab.id, host: activeTab.host, port: activeTab.port });
  };

  const disconnect = () => {
    if (!activeTab) return;
    socket?.emit('master-disconnect', { connectionId: activeTab.id });
  };

  const read = () => {
    if (!activeTab) return;
    socket?.emit('master-read', { connectionId: activeTab.id, address: 0, quantity: 10, type: 'holding' });
  };

  const togglePolling = () => {
    if (!activeTab || !activeTab.connected) return;
    
    const newPollingState = !activeTab.polling;
    updateActiveTab({ polling: newPollingState });
    
    if (newPollingState) {
      socket?.emit('master-start-polling', { 
        connectionId: activeTab.id, 
        address: 0, 
        quantity: 10, 
        type: 'holding', 
        interval: activeTab.interval 
      });
    } else {
      socket?.emit('master-stop-polling', { connectionId: activeTab.id });
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <header>
        <h2 className="text-3xl font-bold tracking-tight">Modbus 主站</h2>
        <p className="text-muted-foreground mt-1">管理多个主站连接，监控不同的仿真从站。</p>
      </header>

      {/* Browser-like Tabs */}
      <div className="flex items-center gap-1 border-b border-border overflow-x-auto pb-px">
        {tabs.map(tab => (
          <div
            key={tab.id}
            onClick={() => setActiveTabId(tab.id)}
            className={`
              group flex items-center gap-2 px-4 py-2 rounded-t-lg cursor-pointer transition-colors min-w-[120px] max-w-[200px]
              ${activeTabId === tab.id 
                ? 'bg-card border-x border-t border-border text-foreground' 
                : 'bg-muted/30 text-muted-foreground hover:bg-muted/50 border-transparent'}
            `}
          >
            <Server size={14} className={tab.connected ? 'text-emerald-500' : ''} />
            <span className="text-sm font-medium truncate flex-1">{tab.name}</span>
            {tabs.length > 1 && (
              <button 
                onClick={(e) => closeTab(tab.id, e)}
                className={`p-0.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-muted-foreground/20 transition-all ${activeTabId === tab.id ? 'opacity-100' : ''}`}
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}
        <button 
          onClick={addTab}
          className="p-2 ml-1 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors"
          title="新建连接"
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Active Tab Content */}
      {activeTab && (
        <div className="space-y-6">
          <div className="flex gap-4 items-center bg-card p-4 rounded-xl border border-border">
            <div className="flex-1 flex gap-4 items-center">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">主机地址 (IP)</label>
                <input 
                  value={activeTab.host} 
                  onChange={e => updateActiveTab({ host: e.target.value })} 
                  disabled={activeTab.connected}
                  className="bg-background border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">端口</label>
                <input 
                  type="number" 
                  value={activeTab.port} 
                  onChange={e => updateActiveTab({ port: parseInt(e.target.value) })} 
                  disabled={activeTab.connected}
                  className="bg-background border border-border rounded-lg px-3 py-2 text-sm w-24 focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                />
              </div>
            </div>
            <div className="pt-5">
              <button 
                onClick={activeTab.connected ? disconnect : connect} 
                className={`px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                  activeTab.connected 
                    ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' 
                    : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                }`}
              >
                <Power size={16} />
                {activeTab.connected ? '断开连接' : '建立连接'}
              </button>
            </div>
          </div>

          {activeTab.error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm flex items-center gap-2">
              <Zap size={16} />
              {activeTab.error}
            </div>
          )}

          <Card title="寄存器监控" subtitle="Holding Registers">
            <div className="flex flex-wrap gap-4 mb-4 items-center justify-between">
              <div className="flex items-center gap-2">
                <button 
                  onClick={read} 
                  disabled={!activeTab.connected || activeTab.polling}
                  className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-bold hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <RefreshCw size={16} /> 单次读取
                </button>
                
                <div className="h-6 w-px bg-border mx-2"></div>
                
                <button 
                  onClick={togglePolling} 
                  disabled={!activeTab.connected}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    activeTab.polling
                      ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'
                      : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                  }`}
                >
                  {activeTab.polling ? <Square size={16} /> : <Play size={16} />}
                  {activeTab.polling ? '停止轮询' : '自动轮询'}
                </button>
                
                <div className="flex items-center gap-2 ml-2">
                  <span className="text-sm text-muted-foreground">间隔:</span>
                  <input 
                    type="number" 
                    value={activeTab.interval}
                    onChange={e => updateActiveTab({ interval: Math.max(100, parseInt(e.target.value) || 1000) })}
                    disabled={activeTab.polling || !activeTab.connected}
                    className="bg-background border border-border rounded-md px-2 py-1 text-sm w-20 focus:ring-2 focus:ring-primary/20 outline-none disabled:opacity-50"
                  />
                  <span className="text-sm text-muted-foreground">ms</span>
                </div>
              </div>
            </div>
            
            {activeTab.data.length > 0 ? (
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {activeTab.data.map((val, i) => (
                  <div key={i} className="p-3 bg-background border border-border rounded-lg text-center shadow-sm relative overflow-hidden group">
                    {activeTab.polling && (
                      <div className="absolute top-0 left-0 w-full h-0.5 bg-emerald-500/50 animate-pulse"></div>
                    )}
                    <div className="text-[10px] text-muted-foreground mb-1">@{i}</div>
                    <div className="font-mono font-bold text-foreground">{val}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded-xl">
                {activeTab.connected ? '点击“单次读取”或“自动轮询”获取寄存器值' : '请先建立连接'}
              </div>
            )}
          </Card>
        </div>
      )}
    </motion.div>
  );
};
