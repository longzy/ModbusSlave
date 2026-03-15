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
      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">活跃从站</span>
      <button onClick={onAdd} className="text-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400">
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
                ? 'bg-muted text-emerald-600 dark:text-emerald-400 border border-border' 
                : 'text-muted-foreground hover:bg-muted/50'
            }`}
          >
            <span className="truncate">{slave.name}</span>
            <span className="text-[10px] opacity-50 font-mono">ID:{slave.unitId}</span>
          </button>
          {slaves.length > 1 && (
            <button 
              onClick={() => onRemove(slave.unitId)}
              className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-red-500 transition-all"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      ))}
    </div>
  </div>
);
