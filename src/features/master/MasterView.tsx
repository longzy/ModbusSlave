import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Zap, Terminal, Power, RefreshCw, Plus, X, Server, Play, Square, Send } from 'lucide-react';
import { Card, Button, Input, Select } from '../../components/ui';
import { useModbusSocket } from '../../hooks/useModbusSocket';

interface MasterTab {
  id: string;
  name: string;
  host: string;
  port: number;
  unitId: number;
  connected: boolean;
  data: number[];
  error: string | null;
  polling: boolean;
  interval: number;
  readType: 'holding' | 'input' | 'coil' | 'discrete';
  readAddress: number;
  readQuantity: number;
  writeAddress: number;
  writeValue: number;
}

export const MasterView = () => {
  const { socket } = useModbusSocket();
  const [tabs, setTabs] = useState<MasterTab[]>([
    { id: 'default', name: '连接 1', host: '127.0.0.1', port: 5020, unitId: 1, connected: false, data: [], error: null, polling: false, interval: 1000, readType: 'holding', readAddress: 0, readQuantity: 10, writeAddress: 0, writeValue: 0 }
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

    const handleWriteResult = ({ connectionId, success, error }: any) => {
      setTabs(prev => prev.map(t => t.id === connectionId ? { ...t, error: error || (success ? null : '写入失败') } : t));
      if (success) {
        // Trigger a read to update the UI if not polling
        const tab = tabs.find(t => t.id === connectionId);
        if (tab && !tab.polling && socket) {
          socket.emit('master-read', { 
            connectionId: tab.id, 
            unitId: tab.unitId,
            address: tab.readAddress, 
            quantity: tab.readQuantity, 
            type: tab.readType 
          });
        }
      }
    };

    socket.on('master-status', handleStatus);
    socket.on('master-read-result', handleReadResult);
    socket.on('master-write-result', handleWriteResult);

    return () => {
      socket.off('master-status', handleStatus);
      socket.off('master-read-result', handleReadResult);
      socket.off('master-write-result', handleWriteResult);
    };
  }, [socket, tabs]);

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
      unitId: 1,
      connected: false,
      data: [],
      error: null,
      polling: false,
      interval: 1000,
      readType: 'holding',
      readAddress: 0,
      readQuantity: 10,
      writeAddress: 0,
      writeValue: 0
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
    socket?.emit('master-read', { 
      connectionId: activeTab.id, 
      unitId: activeTab.unitId,
      address: activeTab.readAddress, 
      quantity: activeTab.readQuantity, 
      type: activeTab.readType 
    });
  };

  const write = () => {
    if (!activeTab) return;
    socket?.emit('master-write', {
      connectionId: activeTab.id,
      unitId: activeTab.unitId,
      address: activeTab.writeAddress,
      value: activeTab.writeValue,
      type: activeTab.readType === 'coil' || activeTab.readType === 'discrete' ? 'coil' : 'holding'
    });
  };

  const togglePolling = () => {
    if (!activeTab || !activeTab.connected) return;
    
    const newPollingState = !activeTab.polling;
    updateActiveTab({ polling: newPollingState });
    
    if (newPollingState) {
      socket?.emit('master-start-polling', { 
        connectionId: activeTab.id, 
        unitId: activeTab.unitId,
        address: activeTab.readAddress, 
        quantity: activeTab.readQuantity, 
        type: activeTab.readType, 
        interval: activeTab.interval 
      });
    } else {
      socket?.emit('master-stop-polling', { connectionId: activeTab.id });
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight">Modbus 主站</h2>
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
              <Input 
                label="主机地址 (IP)"
                value={activeTab.host} 
                onChange={e => updateActiveTab({ host: e.target.value })} 
                disabled={activeTab.connected}
              />
              <Input 
                label="端口"
                type="number" 
                value={activeTab.port} 
                onChange={e => updateActiveTab({ port: parseInt(e.target.value) })} 
                disabled={activeTab.connected}
                className="w-24" 
                fullWidth={false}
              />
              <Input 
                label="从站 ID (Unit ID)"
                type="number" 
                min="1"
                max="247"
                value={activeTab.unitId} 
                onChange={e => updateActiveTab({ unitId: parseInt(e.target.value) || 1, data: [] })} 
                disabled={activeTab.polling || !activeTab.connected === false}
                className="w-24" 
                fullWidth={false}
              />
            </div>
            <div className="pt-5">
              <Button 
                onClick={activeTab.connected ? disconnect : connect} 
                variant={activeTab.connected ? 'danger' : 'primary'}
                className="px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all"
              >
                <Power size={16} />
                {activeTab.connected ? '断开连接' : '建立连接'}
              </Button>
            </div>
          </div>

          {activeTab.error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm flex items-center gap-2">
              <Zap size={16} />
              {activeTab.error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card 
                title="数据监控" 
                subtitle={
                  activeTab.readType === 'holding' ? 'Holding Registers (4x)' :
                  activeTab.readType === 'input' ? 'Input Registers (3x)' :
                  activeTab.readType === 'coil' ? 'Coils (0x)' : 'Discrete Inputs (1x)'
                }
              >
                <div className="flex flex-wrap gap-4 mb-4 items-end bg-muted/30 p-3 rounded-lg border border-border">
                  <Select
                    label="数据类型"
                    value={activeTab.readType}
                    onChange={e => updateActiveTab({ readType: e.target.value as any, data: [] })}
                    disabled={activeTab.polling || !activeTab.connected}
                    fullWidth={false}
                    className="w-48"
                  >
                    <option value="coil">Coils (0x)</option>
                    <option value="discrete">Discrete Inputs (1x)</option>
                    <option value="input">Input Registers (3x)</option>
                    <option value="holding">Holding Registers (4x)</option>
                  </Select>
                  <Input
                    label="起始地址"
                    type="number"
                    min="0"
                    value={activeTab.readAddress}
                    onChange={e => updateActiveTab({ readAddress: Math.max(0, parseInt(e.target.value) || 0), data: [] })}
                    disabled={activeTab.polling || !activeTab.connected}
                    className="w-24"
                    fullWidth={false}
                  />
                  <Input
                    label="读取数量"
                    type="number"
                    min="1"
                    max="125"
                    value={activeTab.readQuantity}
                    onChange={e => updateActiveTab({ readQuantity: Math.min(125, Math.max(1, parseInt(e.target.value) || 1)), data: [] })}
                    disabled={activeTab.polling || !activeTab.connected}
                    className="w-24"
                    fullWidth={false}
                  />
                </div>

            <div className="flex flex-wrap gap-4 mb-4 items-center justify-between">
              <div className="flex items-center gap-2">
                <Button 
                  onClick={read} 
                  disabled={!activeTab.connected || activeTab.polling}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RefreshCw size={16} /> 单次读取
                </Button>
                
                <div className="h-6 w-px bg-border mx-2"></div>
                
                <Button 
                  onClick={togglePolling} 
                  disabled={!activeTab.connected}
                  variant={activeTab.polling ? 'danger' : 'primary'}
                  className="flex items-center gap-2"
                >
                  {activeTab.polling ? <Square size={16} /> : <Play size={16} />}
                  {activeTab.polling ? '停止轮询' : '自动轮询'}
                </Button>
                
                <div className="flex items-center gap-2 ml-2">
                  <span className="text-sm text-muted-foreground">间隔:</span>
                  <Input 
                    type="number" 
                    value={activeTab.interval}
                    onChange={e => updateActiveTab({ interval: Math.max(100, parseInt(e.target.value) || 1000) })}
                    disabled={activeTab.polling || !activeTab.connected}
                    className="w-20"
                    fullWidth={false}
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
                    <div className="text-[10px] text-muted-foreground mb-1">@{activeTab.readAddress + i}</div>
                    <div className="font-mono font-bold text-foreground">
                      {activeTab.readType === 'coil' || activeTab.readType === 'discrete' 
                        ? (val ? <span className="text-emerald-500">TRUE</span> : <span className="text-muted-foreground">FALSE</span>)
                        : val}
                    </div>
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

            <div className="lg:col-span-1">
              <Card title="写入数据" subtitle="向从站写入单个值">
                <div className="space-y-4">
                  <div className="flex flex-col gap-1">
                    <Select
                      label="目标类型"
                      value={activeTab.readType === 'coil' || activeTab.readType === 'discrete' ? 'coil' : 'holding'}
                      disabled
                    >
                      <option value="coil">Coil (0x)</option>
                      <option value="holding">Holding Register (4x)</option>
                    </Select>
                    <span className="text-[10px] text-muted-foreground mt-1">
                      写入类型由当前监控的数据类型决定。
                    </span>
                  </div>

                  <Input
                    label="目标地址"
                    type="number"
                    min="0"
                    value={activeTab.writeAddress}
                    onChange={e => updateActiveTab({ writeAddress: Math.max(0, parseInt(e.target.value) || 0) })}
                    disabled={!activeTab.connected}
                  />

                  <div className="flex flex-col gap-1">
                    {activeTab.readType === 'coil' || activeTab.readType === 'discrete' ? (
                      <Select
                        label="写入数值"
                        value={activeTab.writeValue}
                        onChange={e => updateActiveTab({ writeValue: parseInt(e.target.value) })}
                        disabled={!activeTab.connected}
                      >
                        <option value="1">TRUE (1)</option>
                        <option value="0">FALSE (0)</option>
                      </Select>
                    ) : (
                      <Input
                        label="写入数值"
                        type="number"
                        min="0"
                        max="65535"
                        value={activeTab.writeValue}
                        onChange={e => updateActiveTab({ writeValue: Math.min(65535, Math.max(0, parseInt(e.target.value) || 0)) })}
                        disabled={!activeTab.connected}
                      />
                    )}
                  </div>

                  <Button
                    onClick={write}
                    disabled={!activeTab.connected}
                    className="w-full flex items-center justify-center gap-2 mt-4"
                  >
                    <Send size={16} /> 发送写入请求
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
