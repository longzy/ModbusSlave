import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import { SlaveData } from '../../types/modbus';

interface DataStoreViewProps {
  slave: SlaveData;
  onUpdate: (type: string, address: number, value: number) => void;
}

export const DataStoreView = ({ slave, onUpdate }: DataStoreViewProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCell, setEditingCell] = useState<{ type: string, address: number } | null>(null);
  const [editValue, setEditValue] = useState('');

  const filteredRegisters = useMemo(() => {
    const registers = slave.holdingRegisters as number[];
    return registers
      .map((val, idx) => ({ address: idx, value: val }))
      .filter(r => r.address.toString().includes(searchQuery) || r.value.toString().includes(searchQuery))
      .slice(0, 100);
  }, [slave, searchQuery]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">数据存储: {slave.name}</h2>
          <p className="text-zinc-500 mt-1">直接编辑单元 ID {slave.unitId} 的寄存器数据。</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
          <input
            type="text"
            placeholder="搜索地址或数值..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 w-64"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="保持寄存器" subtitle="读/写 (4x)">
          <div className="max-h-[500px] overflow-y-auto border border-zinc-800 rounded-lg custom-scrollbar">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-800/50 text-zinc-400 sticky top-0">
                <tr>
                  <th className="px-4 py-2 font-medium">地址</th>
                  <th className="px-4 py-2 font-medium">数值 (十进制)</th>
                  <th className="px-4 py-2 font-medium">数值 (十六进制)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredRegisters.map((reg) => (
                  <tr 
                    key={reg.address} 
                    className="hover:bg-zinc-800/30 transition-colors group cursor-pointer"
                    onClick={() => {
                      setEditingCell({ type: 'holding', address: reg.address });
                      setEditValue(reg.value.toString());
                    }}
                  >
                    <td className="px-4 py-3 font-mono text-zinc-500">{reg.address.toString().padStart(4, '0')}</td>
                    <td className="px-4 py-3">
                      {editingCell?.address === reg.address && editingCell?.type === 'holding' ? (
                        <input
                          autoFocus
                          type="number"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => onUpdate('holding', reg.address, parseInt(editValue) || 0)}
                          onKeyDown={(e) => e.key === 'Enter' && onUpdate('holding', reg.address, parseInt(editValue) || 0)}
                          className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 rounded px-2 py-0.5 w-24 outline-none"
                        />
                      ) : (
                        <span className="font-medium text-zinc-200 group-hover:text-emerald-400 transition-colors">
                          {reg.value}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-500">0x{reg.value.toString(16).toUpperCase().padStart(4, '0')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="线圈" subtitle="读/写 (0x)">
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3 max-h-[500px] overflow-y-auto p-2 custom-scrollbar">
            {(slave.coils as number[]).slice(0, 128).map((val, idx) => (
              <button
                key={idx}
                onClick={() => onUpdate('coil', idx, val ? 0 : 1)}
                className={`aspect-square rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
                  val 
                    ? 'bg-emerald-500 border-emerald-400 text-black shadow-lg shadow-emerald-500/20' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                }`}
              >
                <span className="text-[10px] font-bold opacity-50">{idx}</span>
                <span className="text-xs font-black">{val ? '开启' : '关闭'}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </motion.div>
  );
};
