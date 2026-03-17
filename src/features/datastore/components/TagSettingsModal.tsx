import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings2, Plus, Trash2, Info, CheckCircle2, Activity } from 'lucide-react';
import { Tag, ScalingConfig, BitLabel } from '../../../types/modbus';

interface TagSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tag: Tag;
  onSave: (updatedTag: Tag) => void;
}

export const TagSettingsModal = ({ isOpen, onClose, tag, onSave }: TagSettingsModalProps) => {
  const [name, setName] = useState(tag.name);
  const [description, setDescription] = useState(tag.description || '');
  const [group, setGroup] = useState(tag.group || '');
  const [scaling, setScaling] = useState<ScalingConfig>(tag.scaling || {
    enabled: false,
    multiplier: 1,
    offset: 0,
    unit: '',
    precision: 2
  });
  const [bitLabels, setBitLabels] = useState<BitLabel[]>(tag.bitLabels || []);

  useEffect(() => {
    setName(tag.name);
    setDescription(tag.description || '');
    setGroup(tag.group || '');
    setScaling(tag.scaling || {
      enabled: false,
      multiplier: 1,
      offset: 0,
      unit: '',
      precision: 2
    });
    setBitLabels(tag.bitLabels || []);
  }, [tag]);

  const handleSave = () => {
    onSave({
      ...tag,
      name,
      description,
      group,
      scaling,
      bitLabels
    });
    onClose();
  };

  const addBitLabel = () => {
    if (bitLabels.length >= 16) return;
    const nextBit = bitLabels.length > 0 ? Math.max(...bitLabels.map(b => b.bit)) + 1 : 0;
    if (nextBit > 15) return;
    setBitLabels([...bitLabels, { bit: nextBit, label: `Bit ${nextBit}` }]);
  };

  const removeBitLabel = (index: number) => {
    setBitLabels(bitLabels.filter((_, i) => i !== index));
  };

  const updateBitLabel = (index: number, field: keyof BitLabel, value: any) => {
    const newLabels = [...bitLabels];
    newLabels[index] = { ...newLabels[index], [field]: value };
    setBitLabels(newLabels);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-card border border-border shadow-2xl rounded-2xl z-[101] overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Settings2 className="text-emerald-500" size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black tracking-tight">点位高级设置</h2>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">地址: {tag.address.toString().padStart(4, '0')} | 类型: {tag.type.toUpperCase()}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar space-y-8">
              {/* Basic Info */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground/60">
                  <Info size={14} />
                  <span>基本信息</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">别名 (Tag Name)</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                      placeholder="例如: 锅炉温度"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">分组 (Group)</label>
                    <input
                      type="text"
                      value={group}
                      onChange={(e) => setGroup(e.target.value)}
                      className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                      placeholder="例如: 1号生产线"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">描述 (Description)</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all min-h-[80px]"
                    placeholder="详细描述该点位的作用..."
                  />
                </div>
              </section>

              {/* Data Scaling */}
              {(tag.type === 'holding' || tag.type === 'input') && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground/60">
                      <Activity size={14} />
                      <span>数据缩放 (Scaling)</span>
                    </div>
                    <button
                      onClick={() => setScaling({ ...scaling, enabled: !scaling.enabled })}
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                        scaling.enabled ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {scaling.enabled ? '已启用' : '已禁用'}
                    </button>
                  </div>

                  {scaling.enabled && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="grid grid-cols-2 gap-4 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl"
                    >
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">乘数 (Multiplier)</label>
                        <input
                          type="number"
                          value={scaling.multiplier}
                          onChange={(e) => setScaling({ ...scaling, multiplier: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">偏移量 (Offset)</label>
                        <input
                          type="number"
                          value={scaling.offset}
                          onChange={(e) => setScaling({ ...scaling, offset: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">单位 (Unit)</label>
                        <input
                          type="text"
                          value={scaling.unit}
                          onChange={(e) => setScaling({ ...scaling, unit: e.target.value })}
                          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                          placeholder="例如: °C, Bar, %"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">精度 (Precision)</label>
                        <input
                          type="number"
                          value={scaling.precision}
                          onChange={(e) => setScaling({ ...scaling, precision: parseInt(e.target.value) || 0 })}
                          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                          min="0"
                          max="10"
                        />
                      </div>
                      <div className="col-span-2 pt-2 border-t border-emerald-500/10 mt-2">
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold italic">
                          公式: 结果 = 原始值 × {scaling.multiplier} + {scaling.offset} {scaling.unit}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </section>
              )}

              {/* Bit Labels */}
              {(tag.type === 'holding' || tag.type === 'input') && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground/60">
                      <Plus size={14} />
                      <span>位标签 (Bit Labels)</span>
                    </div>
                    <button
                      onClick={addBitLabel}
                      className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-blue-500/20 transition-all"
                    >
                      <Plus size={12} />
                      添加位
                    </button>
                  </div>

                  <div className="space-y-2">
                    {bitLabels.length === 0 ? (
                      <div className="py-8 text-center bg-muted/20 rounded-xl border border-dashed border-border">
                        <p className="text-xs text-muted-foreground/50 font-medium">尚未定义位标签</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2">
                        {bitLabels.map((bl, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl border border-border group/bit">
                            <div className="w-10 space-y-1">
                              <label className="text-[8px] font-black text-muted-foreground uppercase">Bit</label>
                              <input
                                type="number"
                                value={bl.bit}
                                min="0"
                                max="15"
                                onChange={(e) => updateBitLabel(index, 'bit', parseInt(e.target.value) || 0)}
                                className="w-full bg-background border border-border rounded px-1.5 py-1 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                              />
                            </div>
                            <div className="flex-1 space-y-1">
                              <label className="text-[8px] font-black text-muted-foreground uppercase">标签名称</label>
                              <input
                                type="text"
                                value={bl.label}
                                onChange={(e) => updateBitLabel(index, 'label', e.target.value)}
                                className="w-full bg-background border border-border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                                placeholder="例如: 电机运行"
                              />
                            </div>
                            <div className="w-24 space-y-1">
                              <label className="text-[8px] font-black text-muted-foreground uppercase">激活颜色</label>
                              <select
                                value={bl.activeColor || 'emerald'}
                                onChange={(e) => updateBitLabel(index, 'activeColor', e.target.value)}
                                className="w-full bg-background border border-border rounded px-1.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                              >
                                <option value="emerald">绿色</option>
                                <option value="blue">蓝色</option>
                                <option value="amber">橙色</option>
                                <option value="red">红色</option>
                                <option value="purple">紫色</option>
                              </select>
                            </div>
                            <button
                              onClick={() => removeBitLabel(index)}
                              className="mt-4 p-2 text-muted-foreground/40 hover:text-red-500 transition-colors opacity-0 group-hover/bit:opacity-100"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>

            <div className="p-6 border-t border-border bg-muted/30 flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-8 py-2 bg-emerald-500 text-white rounded-xl font-black text-sm shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
              >
                <CheckCircle2 size={16} />
                保存设置
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
