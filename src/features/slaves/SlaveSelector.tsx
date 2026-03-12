import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { SlaveData } from '../../types/modbus';

interface SlaveSelectorProps {
  slaves: SlaveData[];
  selectedUnitId: number;
  onSelect: (unitId: number) => void;
  onAdd: () => void;
  onRemove: (unitId: number) => void;
}

export const SlaveSelector = ({ slaves, selectedUnitId, onSelect, onAdd, onRemove }: SlaveSelectorProps) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between px-2">
      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">活跃从站</span>
      <button onClick={onAdd} className="text-emerald-500 hover:text-emerald-400">
        <Plus size={14} />
      </button>
    </div>
    <div className="space-y-1 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
      {slaves.map(slave => (
        <div key={slave.unitId} className="group flex items-center gap-1">
          <button
            onClick={() => onSelect(slave.unitId)}
            className={`flex-1 text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center justify-between ${
              selectedUnitId === slave.unitId 
                ? 'bg-zinc-800 text-emerald-400 border border-zinc-700' 
                : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            <span className="truncate">{slave.name}</span>
            <span className="text-[10px] opacity-50 font-mono">ID:{slave.unitId}</span>
          </button>
          {slaves.length > 1 && (
            <button 
              onClick={() => onRemove(slave.unitId)}
              className="opacity-0 group-hover:opacity-100 p-1 text-zinc-600 hover:text-red-400 transition-all"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      ))}
    </div>
  </div>
);
