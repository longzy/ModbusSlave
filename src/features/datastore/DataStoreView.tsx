import React, { useState, useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  RefreshCw, 
  Database, 
  Filter,
  Plus,
  LineChart,
  Tag as TagIcon,
  X,
  Settings2,
  Hash,
  Activity,
  Binary
} from 'lucide-react';
import { Card } from '../../components/ui';
// import { useModbusStore } from '../../store/useModbusStore';
import { DataType, Endianness, parseRegisters, writeValueToRegisters } from '../../utils/modbusUtils';
import { DataStoreHeader } from './components/DataStoreHeader';
import { TrendChartSection } from './components/TrendChartSection';
import { DataStoreTabs, TabType } from './components/DataStoreTabs';
import { ViewSettingsBar } from './components/ViewSettingsBar';
import { BatchFillModal, BatchTagModal } from './components/BatchOperations';
import { DataStoreFilterBar } from './components/DataStoreFilterBar';
import { DataTable } from './components/DataTable';
import { BitGrid } from './components/BitGrid';
import { SlaveData, Tag } from '../../types/modbus';
import { SnapshotManager } from './SnapshotManager';

interface DataStoreViewProps {
  slave: SlaveData;
  onUpdate: (type: string, address: number, value: number) => void;
  onBatchUpdate?: (type: string, startAddress: number, endAddress: number, value: number) => void;
  onUpdateTags: (tags: Tag[]) => void;
  onUpdateWatchlist: (watchlist: { type: string, address: number }[]) => void;
  onSnapshotAction?: {
    create: (name: string) => void;
    apply: (id: string) => void;
    delete: (id: string) => void;
  };
}

// type TabType = 'holding' | 'input' | 'coil' | 'discrete';

export const DataStoreView = ({ slave, onUpdate, onBatchUpdate, onUpdateTags, onUpdateWatchlist, onSnapshotAction }: DataStoreViewProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('holding');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [filterSimulated, setFilterSimulated] = useState(false);
  const [filterWatchlist, setFilterWatchlist] = useState(false);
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
  
  // Batch Menu State (Removed as we use direct buttons now)
  
  // View Range State
  const [startAddress, setStartAddress] = useState<number>(0);
  const [dataLength, setDataLength] = useState<number>(100);
  
  // Trend Chart State
  const [trendItems, setTrendItems] = useState<{type: string, address: number}[]>([]);
  const [history, setHistory] = useState<Record<string, { time: string, value: number }[]>>({});

  // Data Type Settings
  const [dataType, setDataType] = useState<DataType>('Int16');
  const [endianness, setEndianness] = useState<Endianness>('ABCD');

  const isRegister = activeTab === 'holding' || activeTab === 'input';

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
        if (state.filterWatchlist !== undefined) setFilterWatchlist(state.filterWatchlist);
      } catch (e) {
        console.error('Failed to load view state', e);
      }
    }
  }, [slave.unitId]);

  // Save view state whenever it changes
  React.useEffect(() => {
    const state = { activeTab, startAddress, dataLength, dataType, endianness, filterWatchlist };
    localStorage.setItem(`view_state_${slave.unitId}`, JSON.stringify(state));
  }, [slave.unitId, activeTab, startAddress, dataLength, dataType, endianness, filterWatchlist]);

  // Update history when slave data changes
  React.useEffect(() => {
    if (trendItems.length === 0) return;
    
    setHistory(prev => {
      const next = { ...prev };
      const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      trendItems.forEach(item => {
        const isReg = item.type === 'holding' || item.type === 'input';
        const raw = item.type === 'holding' ? slave.holdingRegisters : 
                    item.type === 'input' ? slave.inputRegisters :
                    item.type === 'coil' ? slave.coils : slave.discreteInputs;
                    
        const parsed = isReg ? parseRegisters(raw as number[], dataType, endianness) : raw;
        const step = isReg && ['Int32', 'Uint32', 'Float32'].includes(dataType) ? 2 : 1;
        
        const index = Math.floor(item.address / step);
        const value = parsed[index];
        const key = `${item.type}-${item.address}`;
        
        if (typeof value === 'number') {
          const addrHistory = next[key] || [];
          const newEntry = { time, value };
          next[key] = [...addrHistory, newEntry].slice(-20); // Keep last 20 points
        }
      });
      
      return next;
    });
  }, [slave, trendItems, dataType, endianness]);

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
        const isWatched = slave.watchlist?.some(w => w.address === address && w.type === activeTab) || false;
        
        let scaledValue = val;
        if (tag?.scaling?.enabled && typeof val === 'number') {
          scaledValue = val * tag.scaling.multiplier + tag.scaling.offset;
          if (tag.scaling.precision !== undefined) {
            scaledValue = Number(scaledValue.toFixed(tag.scaling.precision));
          }
        }

        return { 
          address, 
          value: val,
          scaledValue,
          hasRule,
          tag,
          isWatched,
          hex: typeof val === 'number' ? '0x' + (val < 0 ? (val >>> 0) : val).toString(16).toUpperCase().padStart(isRegister ? 4 : 2, '0') : '-'
        };
      });
    } else {
      const raw = activeTab === 'coil' ? slave.coils : slave.discreteInputs;
      data = raw.map((val, idx) => {
        const address = idx;
        const tag = slave.tags?.find(t => t.address === address && t.type === activeTab);
        const isWatched = slave.watchlist?.some(w => w.address === address && w.type === activeTab) || false;
        return { address, value: val, hasRule: false, tag, isWatched };
      });
    }

    return data
      .filter(r => {
        const inRange = filterWatchlist ? true : (r.address >= startAddress && r.address < startAddress + dataLength);
        const matchesSearch = 
          r.address.toString().includes(searchQuery) || 
          r.address.toString().padStart(4, '0').includes(searchQuery) || 
          r.value.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
          (r.tag?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (r.tag?.group || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesGroup = selectedGroup === 'all' || r.tag?.group === selectedGroup;
        const matchesSimFilter = filterSimulated ? r.hasRule : true;
        const matchesWatchlistFilter = filterWatchlist ? r.isWatched : true;
        return inRange && matchesSearch && matchesSimFilter && matchesGroup && matchesWatchlistFilter;
      });
  }, [slave, searchQuery, activeTab, dataType, endianness, filterSimulated, filterWatchlist, startAddress, dataLength, selectedGroup]);

  const groups = useMemo(() => {
    const g = new Set<string>();
    slave.tags?.forEach(t => {
      if (t.group) g.add(t.group);
    });
    return Array.from(g).sort();
  }, [slave.tags]);

  const handleToggleWatchlist = (address: number) => {
    const currentWatchlist = [...(slave.watchlist || [])];
    const index = currentWatchlist.findIndex(w => w.address === address && w.type === activeTab);
    
    if (index !== -1) {
      currentWatchlist.splice(index, 1);
    } else {
      currentWatchlist.push({ type: activeTab, address });
    }
    onUpdateWatchlist(currentWatchlist);
  };

  const handleToggleTrend = (address: number) => {
    setTrendItems(prev => {
      const exists = prev.some(t => t.type === activeTab && t.address === address);
      if (exists) {
        return prev.filter(t => !(t.type === activeTab && t.address === address));
      } else {
        return [...prev, { type: activeTab, address }];
      }
    });
  };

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

  const handleUpdateFullTag = (updatedTag: Tag) => {
    const existingTags = [...(slave.tags || [])];
    const index = existingTags.findIndex(t => t.address === updatedTag.address && t.type === updatedTag.type);
    if (index !== -1) {
      existingTags[index] = updatedTag;
    } else {
      existingTags.push(updatedTag);
    }
    onUpdateTags(existingTags);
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <DataStoreHeader 
        slaveName={slave.name}
        unitId={slave.unitId}
        onImport={importData}
        onExportJson={exportToJson}
        onExportCsv={exportToCsv}
      />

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

      {/* Trend Chart Section */}
      <TrendChartSection 
        watchedAddresses={trendItems.filter(t => t.type === activeTab).map(t => t.address)}
        activeTab={activeTab}
        history={history}
        dataType={dataType}
        onClear={() => setTrendItems(prev => prev.filter(t => t.type !== activeTab))}
      />

      {/* Main Data View */}
      <div className="space-y-6">
        <Card>
          <div className="space-y-6">
            {/* Tabs and Filtering */}
            <div className="space-y-4">
              <DataStoreTabs activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab)} />
              
              <DataStoreFilterBar 
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedGroup={selectedGroup}
                setSelectedGroup={setSelectedGroup}
                groups={groups}
                filterSimulated={filterSimulated}
                setFilterSimulated={setFilterSimulated}
                filterWatchlist={filterWatchlist}
                setFilterWatchlist={setFilterWatchlist}
                onBatchTag={() => setIsBatchTagModalOpen(true)}
                onBatchFill={() => setIsBatchModalOpen(true)}
              />
            </div>

            {/* View Settings Bar */}
            <ViewSettingsBar 
              startAddress={startAddress}
              setStartAddress={setStartAddress}
              dataLength={dataLength}
              setDataLength={setDataLength}
              activeTab={activeTab}
              dataType={dataType}
              setDataType={setDataType}
              endianness={endianness}
              setEndianness={setEndianness}
            />

            {/* Data Display */}
            {isRegister ? (
              <DataTable 
                activeTab={activeTab}
                filteredData={filteredData}
                dataType={dataType}
                watchedAddresses={slave.watchlist?.filter(w => w.type === activeTab).map(w => w.address) || []}
                onToggleWatch={handleToggleWatchlist}
                trendAddresses={trendItems.filter(t => t.type === activeTab).map(t => t.address)}
                onToggleTrend={handleToggleTrend}
                editingCell={editingCell}
                setEditingCell={setEditingCell}
                editValue={editValue}
                setEditValue={setEditValue}
                handleUpdate={handleUpdate}
                editingTag={editingTag}
                setEditingTag={setEditingTag}
                editTagValue={editTagValue}
                setEditTagValue={setEditTagValue}
                handleUpdateTag={handleUpdateTag}
                editingGroup={editingGroup}
                setEditingGroup={setEditingGroup}
                editGroupValue={editGroupValue}
                setEditGroupValue={setEditGroupValue}
                handleUpdateGroup={handleUpdateGroup}
                onUpdateFullTag={handleUpdateFullTag}
              />
            ) : (
              <BitGrid 
                activeTab={activeTab}
                filteredData={filteredData}
                watchedAddresses={slave.watchlist?.filter(w => w.type === activeTab).map(w => w.address) || []}
                onToggleWatch={handleToggleWatchlist}
                onUpdate={onUpdate}
                editingTag={editingTag}
                setEditingTag={setEditingTag}
                editTagValue={editTagValue}
                setEditTagValue={setEditTagValue}
                handleUpdateTag={handleUpdateTag}
              />
            )}
          </div>
        </Card>
      </div>

      {/* Modals */}
      <BatchFillModal 
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        start={batchStart}
        setStart={setBatchStart}
        end={batchEnd}
        setEnd={setBatchEnd}
        value={batchValue}
        setValue={setBatchValue}
        onSubmit={handleBatchSubmit}
      />

      <BatchTagModal 
        isOpen={isBatchTagModalOpen}
        onClose={() => setIsBatchTagModalOpen(false)}
        start={batchTagStart}
        setStart={setBatchTagStart}
        end={batchTagEnd}
        setEnd={setBatchTagEnd}
        name={batchTagName}
        setName={setBatchTagName}
        group={batchTagGroup}
        setGroup={setBatchTagGroup}
        onSubmit={handleBatchTagSubmit}
      />
    </motion.div>
  );
};
