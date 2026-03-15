import React, { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, ChevronUp, Server } from 'lucide-react';
import { SlaveData } from '../../types/modbus';
import { motion, AnimatePresence } from 'motion/react';

interface SlaveSelectorProps {
  slaves: SlaveData[];
  selectedUnitId: number;
  onSelect: (unitId: number) => void;
  onAdd: () => void;
  onRemove: (unitId: number) => void;
}

export const SlaveSelector = ({ slaves, selectedUnitId, onSelect, onAdd, onRemove }: SlaveSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedSlave = slaves.find(s => s.unitId === selectedUnitId) || slaves[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-0 w-full mb-2 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50 flex flex-col"
          >
            <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-muted/30">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">切换从站</span>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onAdd();
                  setIsOpen(false);
                }} 
                className="text-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 p-1 rounded-md hover:bg-emerald-500/10 transition-colors"
                title="添加新从站"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
              {slaves.map(slave => (
                <div key={slave.unitId} className="group flex items-center gap-1">
                  <button
                    onClick={() => {
                      onSelect(slave.unitId);
                      setIsOpen(false);
                    }}
                    className={`flex-1 text-left px-3 py-2.5 rounded-lg text-sm transition-all flex items-center justify-between ${
                      selectedUnitId === slave.unitId 
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium' 
                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Server size={14} className={selectedUnitId === slave.unitId ? 'text-emerald-500' : 'opacity-50'} />
                      <span className="truncate">{slave.name}</span>
                    </div>
                    <span className="text-[10px] opacity-50 font-mono shrink-0 ml-2">ID:{slave.unitId}</span>
                  </button>
                  {slaves.length > 1 && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(slave.unitId);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all shrink-0"
                      title="删除从站"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
          isOpen 
            ? 'bg-muted border-border' 
            : 'bg-card border-transparent hover:bg-muted/50 hover:border-border/50'
        }`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Server size={16} />
          </div>
          <div className="flex flex-col items-start overflow-hidden">
            <span className="text-sm font-medium text-foreground truncate w-full text-left">{selectedSlave?.name || '未知从站'}</span>
            <span className="text-[10px] text-muted-foreground font-mono">Unit ID: {selectedSlave?.unitId}</span>
          </div>
        </div>
        <ChevronUp size={16} className={`text-muted-foreground transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
};
