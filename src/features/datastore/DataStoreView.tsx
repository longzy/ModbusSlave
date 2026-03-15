import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Settings2, Binary, Hash, Activity, Filter, LineChart, X, CopyPlus, Tag as TagIcon, Download, Upload, FileJson, FileSpreadsheet, ChevronDown } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import { SlaveData, Tag } from '../../types/modbus';
import { DataType, Endianness, parseRegisters, writeValueToRegisters } from '../../utils/modbusUtils';
import { ResponsiveContainer, LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

import { SnapshotManager } from './SnapshotManager';

interface DataStoreViewProps {
  slave: SlaveData;
  onUpdate: (type: string, address: number, value: number) => void;
  onBatchUpdate?: (type: string, startAddress: number, endAddress: number, value: number) => void;
  onUpdateTags: (tags: Tag[]) => void;
  onSnapshotAction?: {
    create: (name: string) => void;
    apply: (id: string) => void;
    delete: (id: string) => void;
  };
}

type TabType = 'holding' | 'input' | 'coil' | 'discrete';

export const DataStoreView = ({ slave, onUpdate, onBatchUpdate, onUpdateTags, onSnapshotAction }: DataStoreViewProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('holding');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [filterSimulated, setFilterSimulated] = useState(false);
  const [editingCell, setEditingCell] = useState<{ type: string, address: number } | null>(null);
  const [editingTag, setEditingTag] = useState<{ type: string, address: number } | null>(null);
  const [editingGroup, setEditingGroup] = useState<{ type: string, address: number } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editTagValue, setEditTagValue] = useState('');
  const [editGroupValue, setEditGroupValue] = useState('');
  
  // Batch Fill State
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchStart, setBatchStart] = useState<number>(0);
  const [batchEnd, setBatchEnd] = useState<number>(100);
  const [batchValue, setBatchValue] = useState<string>('0');
  
  // Batch Tag State
  const [isBatchTagModalOpen, setIsBatchTagModalOpen] = useState(false);
  const [batchTagStart, setBatchTagStart] = useState<number>(0);
  const [batchTagEnd, setBatchTagEnd] = useState<number>(100);
  const [batchTagGroup, setBatchTagGroup] = useState<string>('');
  const [batchTagName, setBatchTagName] = useState<string>('');
  
  // Batch Menu State
  const [isBatchMenuOpen, setIsBatchMenuOpen] = useState(false);
  
  // View Range State
  const [startAddress, setStartAddress] = useState<number>(0);
  const [dataLength, setDataLength] = useState<number>(100);
  
  // Trend Chart State
  const [watchedAddresses, setWatchedAddresses] = useState<number[]>([]);
  const [history, setHistory] = useState<Record<number, { time: string, value: number }[]>>({});

  // Data Type Settings
  const [dataType, setDataType] = useState<DataType>('Int16');
  const [endianness, setEndianness] = useState<Endianness>('ABCD');

  // Load view state on mount or slave change
  React.useEffect(() => {
    const saved = localStorage.getItem(`view_state_${slave.unitId}`);
    if (saved) {
      try {
        const state = JSON.parse(saved);
        if (state.activeTab) setActiveTab(state.activeTab);
        if (state.startAddress !== undefined) setStartAddress(state.startAddress);
        if (state.dataLength !== undefined) setDataLength(state.dataLength);
        if (state.dataType) setDataType(state.dataType);
        if (state.endianness) setEndianness(state.endianness);
      } catch (e) {
        console.error('Failed to load view state', e);
      }
    }
  }, [slave.unitId]);

  // Save view state whenever it changes
  React.useEffect(() => {
    const state = { activeTab, startAddress, dataLength, dataType, endianness };
    localStorage.setItem(`view_state_${slave.unitId}`, JSON.stringify(state));
  }, [slave.unitId, activeTab, startAddress, dataLength, dataType, endianness]);

  // Update history when slave data changes
  React.useEffect(() => {
    if (watchedAddresses.length === 0) return;
    
    const isRegister = activeTab === 'holding' || activeTab === 'input';
    const raw = activeTab === 'holding' ? slave.holdingRegisters : 
                activeTab === 'input' ? slave.inputRegisters :
                activeTab === 'coil' ? slave.coils : slave.discreteInputs;
                
    const parsed = isRegister ? parseRegisters(raw as number[], dataType, endianness) : raw;
    const step = isRegister && ['Int32', 'Uint32', 'Float32'].includes(dataType) ? 2 : 1;
    
    setHistory(prev => {
      const next = { ...prev };
      const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      watchedAddresses.forEach(addr => {
        const index = Math.floor(addr / step);
        const value = parsed[index];
        if (typeof value === 'number') {
          const addrHistory = next[addr] || [];
          const newEntry = { time, value };
          next[addr] = [...addrHistory, newEntry].slice(-20); // Keep last 20 points
        }
      });
      
      return next;
    });
  }, [slave, watchedAddresses, activeTab, dataType, endianness]);

  const filteredData = useMemo(() => {
    let data: any[] = [];
    const isRegister = activeTab === 'holding' || activeTab === 'input';
    
    if (isRegister) {
      const raw = activeTab === 'holding' ? slave.holdingRegisters : slave.inputRegisters;
      const parsed = parseRegisters(raw, dataType, endianness);
      const step = ['Int32', 'Uint32', 'Float32'].includes(dataType) ? 2 : 1;
      
      data = parsed.map((val, idx) => {
        const address = idx * step;
        const hasRule = slave.simulationRules.some(r => r.address === address);
        const tag = slave.tags?.find(t => t.address === address && t.type === activeTab);
        return { 
          address, 
          value: val,
          hasRule,
          tag,
          hex: typeof val === 'number' ? '0x' + (val < 0 ? (val >>> 0) : val).toString(16).toUpperCase().padStart(isRegister ? 4 : 2, '0') : '-'
        };
      });
    } else {
      const raw = activeTab === 'coil' ? slave.coils : slave.discreteInputs;
      data = raw.map((val, idx) => {
        const address = idx;
        const tag = slave.tags?.find(t => t.address === address && t.type === activeTab);
        return { address, value: val, hasRule: false, tag };
      });
    }

    return data
      .filter(r => {
        const inRange = r.address >= startAddress && r.address < startAddress + dataLength;
        const matchesSearch = 
          r.address.toString().includes(searchQuery) || 
          r.value.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
          (r.tag?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (r.tag?.group || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesGroup = selectedGroup === 'all' || r.tag?.group === selectedGroup;
        const matchesSimFilter = filterSimulated ? r.hasRule : true;
        return inRange && matchesSearch && matchesSimFilter && matchesGroup;
      });
  }, [slave, searchQuery, activeTab, dataType, endianness, filterSimulated, startAddress, dataLength, selectedGroup]);

  const groups = useMemo(() => {
    const g = new Set<string>();
    slave.tags?.forEach(t => {
      if (t.group) g.add(t.group);
    });
    return Array.from(g).sort();
  }, [slave.tags]);

  const handleUpdateTag = (address: number, name: string) => {
    const existingTags = [...(slave.tags || [])];
    const index = existingTags.findIndex(t => t.address === address && t.type === activeTab);
    
    if (name.trim() === '') {
      if (index !== -1) {
        // Only remove if group is also empty
        if (!existingTags[index].group) {
          existingTags.splice(index, 1);
        } else {
          existingTags[index] = { ...existingTags[index], name: '' };
        }
      }
    } else {
      if (index !== -1) {
        existingTags[index] = { ...existingTags[index], name };
      } else {
        existingTags.push({
          id: Math.random().toString(36).substr(2, 9),
          address,
          name,
          type: activeTab,
        });
      }
    }
    onUpdateTags(existingTags);
    setEditingTag(null);
  };

  const handleUpdateGroup = (address: number, group: string) => {
    const existingTags = [...(slave.tags || [])];
    const index = existingTags.findIndex(t => t.address === address && t.type === activeTab);
    
    if (group.trim() === '') {
      if (index !== -1) {
        if (!existingTags[index].name) {
          existingTags.splice(index, 1);
        } else {
          const { group: _, ...rest } = existingTags[index];
          existingTags[index] = rest as Tag;
        }
      }
    } else {
      if (index !== -1) {
        existingTags[index] = { ...existingTags[index], group };
      } else {
        existingTags.push({
          id: Math.random().toString(36).substr(2, 9),
          address,
          name: '',
          type: activeTab,
          group
        });
      }
    }
    onUpdateTags(existingTags);
    setEditingGroup(null);
  };

  const exportToJson = () => {
    const data = {
      unitId: slave.unitId,
      name: slave.name,
      tags: slave.tags || [],
      registers: {
        holding: slave.holdingRegisters,
        input: slave.inputRegisters,
        coil: slave.coils,
        discrete: slave.discreteInputs
      }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slave_${slave.unitId}_config.json`;
    a.click();
  };

  const exportToCsv = () => {
    let csv = 'Type,Address,Name,Value,Description\n';
    
    const addRows = (type: TabType, raw: number[]) => {
      raw.forEach((val, addr) => {
        const tag = (slave.tags || []).find(t => t.address === addr && t.type === type);
        if (tag || val !== 0) {
          csv += `${type},${addr},"${tag?.name || ''}",${val},"${tag?.description || ''}"\n`;
        }
      });
    };

    addRows('holding', slave.holdingRegisters);
    addRows('input', slave.inputRegisters);
    addRows('coil', slave.coils);
    addRows('discrete', slave.discreteInputs);

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slave_${slave.unitId}_data.csv`;
    a.click();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (file.name.endsWith('.json')) {
        try {
          const data = JSON.parse(content);
          if (data.tags) onUpdateTags(data.tags);
          // Initial values could also be updated here if needed, 
          // but usually we want to preserve current state or have a clear prompt
          // For now, let's just import tags as requested
        } catch (err) {
          alert('JSON 解析失败');
        }
      } else if (file.name.endsWith('.csv')) {
        const lines = content.split('\n');
        const newTags: Tag[] = [];
        // Skip header
        for (let i = 1; i < lines.length; i++) {
          const parts = lines[i].split(',');
          if (parts.length >= 4) {
            const type = parts[0].trim() as any;
            const address = parseInt(parts[1]);
            const name = parts[2].replace(/"/g, '').trim();
            const value = parseFloat(parts[3]);
            
            if (!isNaN(address)) {
              if (name) {
                newTags.push({
                  id: Math.random().toString(36).substr(2, 9),
                  address,
                  name,
                  type
                });
              }
              if (!isNaN(value)) {
                onUpdate(type, address, value);
              }
            }
          }
        }
        if (newTags.length > 0) onUpdateTags(newTags);
      }
    };
    reader.readAsText(file);
  };

  const handleUpdate = (address: number, value: string) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return;

    if (activeTab === 'holding' || activeTab === 'input') {
      const regs = writeValueToRegisters(numValue, dataType, endianness);
      regs.forEach((v, i) => {
        onUpdate(activeTab, address + i, v);
      });
    } else {
      onUpdate(activeTab, address, numValue ? 1 : 0);
    }
    setEditingCell(null);
  };

  const handleBatchSubmit = () => {
    const numValue = parseFloat(batchValue);
    if (isNaN(numValue) || !onBatchUpdate) return;
    onBatchUpdate(activeTab, batchStart, batchEnd, numValue);
    setIsBatchModalOpen(false);
  };

  const handleBatchTagSubmit = () => {
    if (batchTagStart > batchTagEnd) return;
    
    const existingTags = [...(slave.tags || [])];
    
    for (let addr = batchTagStart; addr <= batchTagEnd; addr++) {
      const index = existingTags.findIndex(t => t.address === addr && t.type === activeTab);
      
      const name = batchTagName ? (batchTagStart === batchTagEnd ? batchTagName : `${batchTagName}_${addr - batchTagStart + 1}`) : undefined;
      const group = batchTagGroup || undefined;
      
      if (index !== -1) {
        if (name !== undefined) existingTags[index].name = name;
        if (group !== undefined) existingTags[index].group = group;
      } else {
        if (name || group) {
          existingTags.push({
            id: Math.random().toString(36).substr(2, 9),
            address: addr,
            name: name || '',
            type: activeTab,
            group: group
          });
        }
      }
    }
    
    onUpdateTags(existingTags);
    setIsBatchTagModalOpen(false);
    setBatchTagName('');
    setBatchTagGroup('');
  };

  const tabs = [
    { id: 'holding', label: '保持寄存器', icon: Hash, color: 'text-blue-400' },
    { id: 'input', label: '输入寄存器', icon: Activity, color: 'text-purple-400' },
    { id: 'coil', label: '线圈', icon: Binary, color: 'text-emerald-400' },
    { id: 'discrete', label: '离散输入', icon: Activity, color: 'text-orange-400' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-3xl font-bold tracking-tight truncate text-foreground">数据存储: {slave.name}</h2>
          <p className="text-muted-foreground mt-1 truncate">查看和编辑单元 ID {slave.unitId} 的多类型 Modbus 数据。</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input 
              type="file" 
              id="import-file" 
              className="hidden" 
              accept=".json,.csv"
              onChange={importData}
            />
            <label 
              htmlFor="import-file"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-card border border-border hover:border-muted-foreground/30 text-sm font-bold cursor-pointer transition-all text-foreground"
            >
              <Upload size={16} className="text-emerald-500" />
              导入配置
            </label>
          </div>
          <div className="flex bg-card border border-border rounded-xl p-1">
            <button 
              onClick={exportToJson}
              className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-all flex items-center gap-2 text-xs font-bold"
              title="导出 JSON"
            >
              <FileJson size={16} />
              JSON
            </button>
            <div className="w-px h-4 bg-border self-center mx-1" />
            <button 
              onClick={exportToCsv}
              className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-all flex items-center gap-2 text-xs font-bold"
              title="导出 CSV"
            >
              <FileSpreadsheet size={16} />
              CSV
            </button>
          </div>
        </div>
      </header>

      {/* Snapshots Section */}
      {onSnapshotAction && (
        <Card>
          <SnapshotManager 
            slave={slave}
            onCreate={onSnapshotAction.create}
            onApply={onSnapshotAction.apply}
            onDelete={onSnapshotAction.delete}
          />
        </Card>
      )}

      <AnimatePresence>
        {watchedAddresses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card 
              title={`实时趋势: 多地址对比`} 
              subtitle={`数据类型: ${dataType} | 监控点数: ${watchedAddresses.length}`}
              action={
                <button onClick={() => setWatchedAddresses([])} className="p-1 hover:bg-muted rounded">
                  <X size={16} className="text-muted-foreground" />
                </button>
              }
            >
              <div className="h-64 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <ReLineChart data={
                    // Merge history data from all watched addresses into a single array based on time
                    (Object.values(history) as { time: string, value: number }[][]).reduce((acc: any[], curr) => {
                      curr.forEach(point => {
                        const existing = acc.find(p => p.time === point.time);
                        if (existing) {
                          // Find which address this value belongs to
                          const addr = Object.keys(history).find(k => history[Number(k)].some(p => p.time === point.time && p.value === point.value));
                          if (addr) existing[addr] = point.value;
                        } else {
                          const addr = Object.keys(history).find(k => history[Number(k)].some(p => p.time === point.time && p.value === point.value));
                          if (addr) acc.push({ time: point.time, [addr]: point.value });
                        }
                      });
                      return acc.sort((a, b) => a.time.localeCompare(b.time));
                    }, [])
                  }>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      stroke="var(--muted-foreground)" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      allowDuplicatedCategory={false}
                    />
                    <YAxis 
                      stroke="var(--muted-foreground)" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--popover)', border: '1px solid var(--border)', borderRadius: '8px' }}
                      itemStyle={{ fontSize: '12px', color: 'var(--popover-foreground)' }}
                      labelStyle={{ color: 'var(--muted-foreground)', fontSize: '10px', marginBottom: '4px' }}
                    />
                    {watchedAddresses.map((addr, index) => {
                      const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];
                      const color = colors[index % colors.length];
                      return (
                        <Line 
                          key={addr}
                          type="monotone" 
                          dataKey={addr.toString()} 
                          name={`地址 ${addr}`}
                          stroke={color} 
                          strokeWidth={2} 
                          dot={{ r: 3, fill: color, strokeWidth: 0 }}
                          activeDot={{ r: 5, strokeWidth: 0 }}
                          animationDuration={300}
                          connectNulls={true}
                        />
                      );
                    })}
                  </ReLineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs */}
      <div className="flex p-1 bg-card border border-border rounded-xl w-fit transition-colors duration-300">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id 
                ? 'bg-muted text-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon size={16} className={activeTab === tab.id ? tab.color : ''} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card 
          title={tabs.find(t => t.id === activeTab)?.label || ''} 
          subtitle={activeTab === 'holding' || activeTab === 'input' ? '16-bit 寄存器' : '1-bit 开关量'}
          action={
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <button
                  onClick={() => setIsBatchMenuOpen(!isBatchMenuOpen)}
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-card border border-border hover:bg-muted text-sm font-medium transition-all whitespace-nowrap text-foreground"
                >
                  <CopyPlus size={16} />
                  批量操作
                  <ChevronDown size={14} className={`transition-transform ${isBatchMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                
                <AnimatePresence>
                  {isBatchMenuOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsBatchMenuOpen(false)} 
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 5, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 5, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
                      >
                        <button
                          onClick={() => {
                            setIsBatchModalOpen(true);
                            setIsBatchMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left"
                        >
                          <CopyPlus size={16} className="text-emerald-500" />
                          批量填充数值
                        </button>
                        <button
                          onClick={() => {
                            setIsBatchTagModalOpen(true);
                            setIsBatchMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left border-t border-border"
                        >
                          <TagIcon size={16} className="text-blue-500" />
                          批量设置标签/分组
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
              <button
                onClick={() => setFilterSimulated(!filterSimulated)}
                className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg border transition-all text-sm font-medium whitespace-nowrap ${
                  filterSimulated 
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400' 
                    : 'bg-card border-border text-muted-foreground hover:border-muted-foreground/30'
                }`}
              >
                <Filter size={16} />
                仅显示仿真
              </button>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                <option value="all">所有分组</option>
                {groups.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <div className="relative w-64 hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input
                  type="text"
                  placeholder="搜索地址或数值..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-card border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 w-full text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>
          }
        >
          <div className="space-y-4">
            {/* View Range & Register Settings Bar */}
            <div className="flex flex-col xl:flex-row xl:items-center gap-4 p-4 bg-muted/30 border border-border rounded-xl">
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider shrink-0">
                <Settings2 size={14} /> 视图与解析设置
              </div>
              
              <div className="hidden xl:block h-4 w-px bg-border shrink-0" />
              
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground whitespace-nowrap">起始地址:</span>
                  <input 
                    type="number" 
                    min="0"
                    max="65535"
                    value={startAddress}
                    onChange={(e) => setStartAddress(Math.max(0, parseInt(e.target.value) || 0))}
                    className="bg-card border border-border rounded px-3 py-1.5 text-xs text-foreground outline-none focus:border-emerald-500/50 w-24"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground whitespace-nowrap">数据长度:</span>
                  <input 
                    type="number" 
                    min="1"
                    max="1000"
                    value={dataLength}
                    onChange={(e) => setDataLength(Math.min(1000, Math.max(1, parseInt(e.target.value) || 100)))}
                    className="bg-card border border-border rounded px-3 py-1.5 text-xs text-foreground outline-none focus:border-emerald-500/50 w-24"
                  />
                </div>

                {(activeTab === 'holding' || activeTab === 'input') && (
                  <>
                    <div className="hidden sm:block h-4 w-px bg-border shrink-0" />
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">数据类型:</span>
                      <select 
                        value={dataType}
                        onChange={(e) => setDataType(e.target.value as DataType)}
                        className="bg-card border border-border rounded px-3 py-1.5 text-xs text-foreground outline-none focus:border-emerald-500/50"
                      >
                        <option value="Int16">Int16 (1 Reg)</option>
                        <option value="Uint16">Uint16 (1 Reg)</option>
                        <option value="Int32">Int32 (2 Regs)</option>
                        <option value="Uint32">Uint32 (2 Regs)</option>
                        <option value="Float32">Float32 (2 Regs)</option>
                      </select>
                    </div>
                    {['Int32', 'Uint32', 'Float32'].includes(dataType) && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">字节序:</span>
                        <select 
                          value={endianness}
                          onChange={(e) => setEndianness(e.target.value as Endianness)}
                          className="bg-card border border-border rounded px-3 py-1.5 text-xs text-foreground outline-none focus:border-emerald-500/50"
                        >
                          <option value="ABCD">Big Endian (ABCD)</option>
                          <option value="DCBA">Little Endian (DCBA)</option>
                          <option value="BADC">Mid-Big Endian (BADC)</option>
                          <option value="CDAB">Mid-Little Endian (CDAB)</option>
                        </select>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {activeTab === 'holding' || activeTab === 'input' ? (
              <div className="max-h-[600px] overflow-y-auto border border-border rounded-xl custom-scrollbar">
                <table className="w-full text-left text-sm table-fixed">
                  <thead className="bg-muted text-muted-foreground sticky top-0">
                    <tr>
                      <th className="px-4 py-2 font-medium w-20">地址</th>
                      <th className="px-4 py-2 font-medium w-40">分组 (Group)</th>
                      <th className="px-4 py-2 font-medium w-40">别名 (Tag)</th>
                      <th className="px-4 py-2 font-medium w-40">数值 ({dataType})</th>
                      <th className="px-4 py-2 font-medium w-24">状态</th>
                      <th className="px-4 py-2 font-medium text-right w-20">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredData.map((reg) => (
                      <tr 
                        key={reg.address} 
                        className={`hover:bg-muted/30 transition-colors group cursor-pointer ${watchedAddresses.includes(reg.address) ? 'bg-emerald-500/5' : ''}`}
                        onClick={() => {
                          if (activeTab === 'input') return;
                          setEditingCell({ type: activeTab, address: reg.address });
                          setEditValue(reg.value.toString());
                        }}
                      >
                        <td className="px-4 py-3 font-mono text-muted-foreground truncate">{reg.address.toString().padStart(4, '0')}</td>
                        <td className="px-4 py-3 overflow-hidden">
                          {editingGroup?.address === reg.address && editingGroup?.type === activeTab ? (
                            <input
                              autoFocus
                              type="text"
                              value={editGroupValue}
                              onChange={(e) => setEditGroupValue(e.target.value)}
                              onBlur={() => handleUpdateGroup(reg.address, editGroupValue)}
                              onKeyDown={(e) => e.key === 'Enter' && handleUpdateGroup(reg.address, editGroupValue)}
                              onClick={(e) => e.stopPropagation()}
                              className="bg-background border border-border text-foreground rounded px-2 py-0.5 w-full outline-none text-xs"
                              placeholder="输入分组..."
                            />
                          ) : (
                            <div 
                              className="flex items-center gap-2 min-h-[20px] group/group"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingGroup({ type: activeTab, address: reg.address });
                                setEditGroupValue(reg.tag?.group || '');
                              }}
                            >
                              {reg.tag?.group ? (
                                <span className="text-blue-500 font-bold text-[10px] bg-blue-500/10 px-2 py-0.5 rounded truncate block max-w-full uppercase tracking-wider">
                                  {reg.tag.group}
                                </span>
                              ) : (
                                <span className="text-muted-foreground/50 text-[10px] italic opacity-0 group-hover/group:opacity-100 transition-opacity">点击设置分组</span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 overflow-hidden">
                          {editingTag?.address === reg.address && editingTag?.type === activeTab ? (
                            <input
                              autoFocus
                              type="text"
                              value={editTagValue}
                              onChange={(e) => setEditTagValue(e.target.value)}
                              onBlur={() => handleUpdateTag(reg.address, editTagValue)}
                              onKeyDown={(e) => e.key === 'Enter' && handleUpdateTag(reg.address, editTagValue)}
                              onClick={(e) => e.stopPropagation()}
                              className="bg-background border border-border text-foreground rounded px-2 py-0.5 w-full outline-none text-xs"
                              placeholder="输入别名..."
                            />
                          ) : (
                            <div 
                              className="flex items-center gap-2 min-h-[20px] group/tag"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingTag({ type: activeTab, address: reg.address });
                                setEditTagValue(reg.tag?.name || '');
                              }}
                            >
                              {reg.tag ? (
                                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs bg-emerald-500/10 px-2 py-0.5 rounded truncate block max-w-full">
                                  {reg.tag.name}
                                </span>
                              ) : (
                                <span className="text-muted-foreground/50 text-xs italic opacity-0 group-hover/tag:opacity-100 transition-opacity">点击设置别名</span>
                              )}
                              <TagIcon size={10} className="text-muted-foreground/50 opacity-0 group-hover/tag:opacity-100" />
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 overflow-hidden">
                          <div className="flex flex-col">
                            {editingCell?.address === reg.address && editingCell?.type === activeTab ? (
                              <input
                                autoFocus
                                type="number"
                                step={dataType === 'Float32' ? '0.01' : '1'}
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onBlur={() => handleUpdate(reg.address, editValue)}
                                onKeyDown={(e) => e.key === 'Enter' && handleUpdate(reg.address, editValue)}
                                className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 rounded px-2 py-0.5 w-full outline-none"
                              />
                            ) : (
                              <span className={`font-medium transition-colors truncate ${activeTab === 'holding' ? 'text-foreground group-hover:text-emerald-400' : 'text-muted-foreground'}`}>
                                {dataType === 'Float32' ? Number(reg.value).toFixed(4) : reg.value}
                              </span>
                            )}
                            <span className="text-[10px] text-muted-foreground font-mono truncate">{reg.hex}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {reg.hasRule && (
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full w-fit">
                              <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                              仿真中
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setWatchedAddresses(prev => 
                                prev.includes(reg.address) 
                                  ? prev.filter(a => a !== reg.address)
                                  : [...prev, reg.address]
                              );
                            }}
                            className={`p-2 rounded-lg transition-all ${
                              watchedAddresses.includes(reg.address) 
                                ? 'bg-emerald-500 text-black' 
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                            }`}
                            title="查看实时趋势"
                          >
                            <LineChart size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3 max-h-[600px] overflow-y-auto p-2 custom-scrollbar">
                {filteredData.map((item) => (
                  <div key={item.address} className="relative group/btn">
                    <button
                      disabled={activeTab === 'discrete'}
                      onClick={() => onUpdate(activeTab, item.address, item.value ? 0 : 1)}
                      className={`w-full aspect-square rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                        item.value 
                          ? activeTab === 'coil' 
                            ? 'bg-emerald-500 border-emerald-400 text-black shadow-lg shadow-emerald-500/20' 
                            : 'bg-orange-500 border-orange-400 text-black shadow-lg shadow-orange-500/20'
                          : 'bg-card border-border text-muted-foreground hover:border-accent'
                      } ${activeTab === 'discrete' ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <span className="text-[10px] font-bold opacity-50">{item.address}</span>
                      <span className="text-xs font-black">{item.value ? 'ON' : 'OFF'}</span>
                    </button>
                    
                    {/* Tag Overlay for Bits */}
                    {item.tag && (
                      <div className="absolute -top-1 -right-1 bg-popover border border-border rounded px-1.5 py-0.5 text-[8px] font-bold text-emerald-400 shadow-xl pointer-events-none">
                        {item.tag.name}
                      </div>
                    )}
                    
                    {/* Watch Trigger */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setWatchedAddresses(prev => 
                          prev.includes(item.address) 
                            ? prev.filter(a => a !== item.address)
                            : [...prev, item.address]
                        );
                      }}
                      className={`absolute top-1 left-1 p-1 rounded transition-opacity ${
                        watchedAddresses.includes(item.address) 
                          ? 'bg-emerald-500/20 text-emerald-400 opacity-100' 
                          : 'bg-background/50 text-muted-foreground opacity-0 group-hover/btn:opacity-100'
                      }`}
                      title="查看趋势"
                    >
                      <LineChart size={8} />
                    </button>

                    {/* Tag Edit Trigger */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingTag({ type: activeTab, address: item.address });
                        setEditTagValue(item.tag?.name || '');
                      }}
                      className="absolute bottom-1 right-1 p-1 bg-background/50 rounded opacity-0 group-hover/btn:opacity-100 transition-opacity"
                    >
                      <TagIcon size={8} className="text-muted-foreground" />
                    </button>

                    {editingTag?.address === item.address && editingTag?.type === activeTab && (
                      <div className="absolute inset-0 z-10 bg-card rounded-xl p-2 flex flex-col gap-2">
                        <input
                          autoFocus
                          type="text"
                          value={editTagValue}
                          onChange={(e) => setEditTagValue(e.target.value)}
                          onBlur={() => handleUpdateTag(item.address, editTagValue)}
                          onKeyDown={(e) => e.key === 'Enter' && handleUpdateTag(item.address, editTagValue)}
                          className="w-full bg-background border border-border text-foreground rounded px-1 py-0.5 text-[10px] outline-none"
                          placeholder="别名..."
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Batch Fill Modal */}
      <AnimatePresence>
        {isBatchModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h3 className="text-lg font-bold">批量填充 {tabs.find(t => t.id === activeTab)?.label}</h3>
                <button onClick={() => setIsBatchModalOpen(false)} className="p-1 hover:bg-muted rounded-lg transition-colors">
                  <X size={20} className="text-muted-foreground" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">起始地址</label>
                    <input
                      type="number"
                      min="0"
                      max="65535"
                      value={batchStart}
                      onChange={(e) => setBatchStart(parseInt(e.target.value) || 0)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">结束地址</label>
                    <input
                      type="number"
                      min="0"
                      max="65535"
                      value={batchEnd}
                      onChange={(e) => setBatchEnd(parseInt(e.target.value) || 0)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">目标数值</label>
                  <input
                    type="number"
                    value={batchValue}
                    onChange={(e) => setBatchValue(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 p-4 border-t border-border bg-muted/50">
                <button
                  onClick={() => setIsBatchModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchSubmit}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-emerald-500 text-black hover:bg-emerald-400 transition-colors"
                >
                  确认填充
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Batch Tag Modal */}
      <AnimatePresence>
        {isBatchTagModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h3 className="text-lg font-bold">批量设置标签/分组</h3>
                <button onClick={() => setIsBatchTagModalOpen(false)} className="p-1 hover:bg-muted rounded-lg transition-colors">
                  <X size={20} className="text-muted-foreground" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">起始地址</label>
                    <input
                      type="number"
                      min="0"
                      max="65535"
                      value={batchTagStart}
                      onChange={(e) => setBatchTagStart(parseInt(e.target.value) || 0)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">结束地址</label>
                    <input
                      type="number"
                      min="0"
                      max="65535"
                      value={batchTagEnd}
                      onChange={(e) => setBatchTagEnd(parseInt(e.target.value) || 0)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">统一分组 (Group) <span className="text-muted-foreground/60 text-xs">- 留空则不修改</span></label>
                  <input
                    type="text"
                    value={batchTagGroup}
                    onChange={(e) => setBatchTagGroup(e.target.value)}
                    placeholder="例如：动力系统"
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">基础别名 (Tag) <span className="text-muted-foreground/60 text-xs">- 留空则不修改</span></label>
                  <input
                    type="text"
                    value={batchTagName}
                    onChange={(e) => setBatchTagName(e.target.value)}
                    placeholder="例如：Motor (将自动生成 Motor_1, Motor_2...)"
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 p-4 border-t border-border bg-muted/50">
                <button
                  onClick={() => setIsBatchTagModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchTagSubmit}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-emerald-500 text-black hover:bg-emerald-400 transition-colors"
                >
                  确认设置
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
