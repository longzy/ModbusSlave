import React, { useState } from 'react';
import { Camera, Play, Trash2, Plus, Clock, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SlaveData, Snapshot } from '../../types/modbus';

interface SnapshotManagerProps {
  slave: SlaveData;
  onCreate: (name: string) => void;
  onApply: (id: string) => void;
  onDelete: (id: string) => void;
}

export const SnapshotManager = ({ slave, onCreate, onApply, onDelete }: SnapshotManagerProps) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [lastApplied, setLastApplied] = useState<string | null>(null);

  const handleCreate = () => {
    if (!newName.trim()) return;
    onCreate(newName);
    setNewName('');
    setIsCreating(false);
  };

  const handleApply = (id: string) => {
    onApply(id);
    setLastApplied(id);
    setTimeout(() => setLastApplied(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">数据快照 (Snapshots)</h3>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-bold transition-all"
        >
          <Plus size={14} />
          保存当前状态
        </button>
      </div>

      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-card border border-border rounded-xl space-y-3">
              <input
                autoFocus
                type="text"
                placeholder="快照名称 (如: 正常运行, 超温报警...)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-foreground"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCreate}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-black font-bold py-2 rounded-lg text-xs transition-all"
                >
                  确认保存
                </button>
                <button
                  onClick={() => setIsCreating(false)}
                  className="px-4 bg-muted hover:bg-muted/80 text-muted-foreground py-2 rounded-lg text-xs transition-all"
                >
                  取消
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {slave.snapshots?.length === 0 ? (
          <div className="col-span-full py-8 border border-dashed border-border rounded-xl text-center text-muted-foreground">
            <p className="text-xs">暂无快照，点击上方按钮保存当前寄存器状态。</p>
          </div>
        ) : (
          slave.snapshots?.map((snapshot) => (
            <div
              key={snapshot.id}
              className="group relative p-3 bg-card/50 border border-border rounded-xl hover:border-border/80 transition-all"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-foreground truncate pr-8">{snapshot.name}</h4>
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                    <Clock size={10} />
                    {new Date(snapshot.timestamp).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => onDelete(snapshot.id)}
                  className="absolute top-2 right-2 p-1.5 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <button
                onClick={() => handleApply(snapshot.id)}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                  lastApplied === snapshot.id
                    ? 'bg-emerald-500 text-black'
                    : 'bg-muted hover:bg-muted/80 text-foreground'
                }`}
              >
                {lastApplied === snapshot.id ? (
                  <>
                    <CheckCircle2 size={14} />
                    已应用
                  </>
                ) : (
                  <>
                    <Play size={14} />
                    应用快照
                  </>
                )}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
