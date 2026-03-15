import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface BatchFillModalProps {
  isOpen: boolean;
  onClose: () => void;
  start: number;
  setStart: (val: number) => void;
  end: number;
  setEnd: (val: number) => void;
  value: string;
  setValue: (val: string) => void;
  onSubmit: () => void;
}

export const BatchFillModal = ({
  isOpen,
  onClose,
  start,
  setStart,
  end,
  setEnd,
  value,
  setValue,
  onSubmit
}: BatchFillModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-2xl"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">批量填充数值</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">起始地址</label>
              <input 
                type="number" min="0" max="65535"
                value={start}
                onChange={(e) => setStart(parseInt(e.target.value) || 0)}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">结束地址</label>
              <input 
                type="number" min="0" max="65535"
                value={end}
                onChange={(e) => setEnd(parseInt(e.target.value) || 0)}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">填充数值</label>
            <input 
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
          <button 
            onClick={onSubmit}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-bold py-4 rounded-xl transition-all mt-4"
          >
            确认填充
          </button>
        </div>
      </motion.div>
    </div>
  );
};

interface BatchTagModalProps {
  isOpen: boolean;
  onClose: () => void;
  start: number;
  setStart: (val: number) => void;
  end: number;
  setEnd: (val: number) => void;
  name: string;
  setName: (val: string) => void;
  group: string;
  setGroup: (val: string) => void;
  onSubmit: () => void;
}

export const BatchTagModal = ({
  isOpen,
  onClose,
  start,
  setStart,
  end,
  setEnd,
  name,
  setName,
  group,
  setGroup,
  onSubmit
}: BatchTagModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-2xl"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">批量设置标签/分组</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">起始地址</label>
              <input 
                type="number" min="0" max="65535"
                value={start}
                onChange={(e) => setStart(parseInt(e.target.value) || 0)}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">结束地址</label>
              <input 
                type="number" min="0" max="65535"
                value={end}
                onChange={(e) => setEnd(parseInt(e.target.value) || 0)}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">标签前缀 (可选)</label>
            <input 
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如: Sensor"
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            <p className="text-[10px] text-muted-foreground mt-1">留空则不修改名称。多个地址会自动加上编号。</p>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1.5">分组名称 (可选)</label>
            <input 
              type="text"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              placeholder="例如: Zone_A"
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            <p className="text-[10px] text-muted-foreground mt-1">留空则不修改分组。</p>
          </div>
          <button 
            onClick={onSubmit}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-bold py-4 rounded-xl transition-all mt-4"
          >
            确认设置
          </button>
        </div>
      </motion.div>
    </div>
  );
};
