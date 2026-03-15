import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  X, 
  Save, 
  FileJson, 
  LayoutTemplate,
  ArrowRight,
  Search,
  Tag as TagIcon,
  Database
} from 'lucide-react';
import { AssetTemplate, SlaveData, Tag } from '../../types/modbus';

interface TemplateManagerProps {
  templates: AssetTemplate[];
  slaves: SlaveData[];
  onUpdateTemplates: (templates: AssetTemplate[]) => void;
  onApplyTemplate: (unitId: number, templateId: string) => void;
}

export const TemplateManager = ({ templates, slaves, onUpdateTemplates, onApplyTemplate }: TemplateManagerProps) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [sourceSlaveId, setSourceSlaveId] = useState<number | ''>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<AssetTemplate | null>(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [targetSlaveId, setTargetSlaveId] = useState<number | ''>('');

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateTemplate = () => {
    if (!newTemplateName.trim()) return;

    let tags: Tag[] = [];
    let initialValues: { [key: string]: number } = {};

    if (sourceSlaveId !== '') {
      const sourceSlave = slaves.find(s => s.unitId === sourceSlaveId);
      if (sourceSlave) {
        tags = [...(sourceSlave.tags || [])];
        // We could also copy current values as initial values if we wanted
      }
    }

    const newTemplate: AssetTemplate = {
      id: Math.random().toString(36).substr(2, 9),
      name: newTemplateName,
      description: sourceSlaveId !== '' ? `从站 ${sourceSlaveId} 的快照模板` : '手动创建的模板',
      tags,
      initialValues,
      createdAt: new Date().toISOString()
    };

    onUpdateTemplates([...templates, newTemplate]);
    setIsCreateModalOpen(false);
    setNewTemplateName('');
    setSourceSlaveId('');
  };

  const handleDeleteTemplate = (id: string) => {
    onUpdateTemplates(templates.filter(t => t.id !== id));
    if (selectedTemplate?.id === id) setSelectedTemplate(null);
  };

  const handleApplyTemplate = () => {
    if (selectedTemplate && targetSlaveId !== '') {
      onApplyTemplate(Number(targetSlaveId), selectedTemplate.id);
      setIsApplyModalOpen(false);
      setTargetSlaveId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <LayoutTemplate className="text-emerald-500" />
            资产模板 (Asset Templates)
          </h2>
          <p className="text-muted-foreground text-sm mt-1">定义标准化的寄存器配置，快速部署到多个设备</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors font-medium"
        >
          <Plus size={20} />
          新建模板
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Template List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="搜索模板..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredTemplates.length === 0 ? (
              <div className="text-center py-12 bg-card/50 rounded-2xl border border-dashed border-border">
                <LayoutTemplate size={48} className="mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground">暂无模板</p>
              </div>
            ) : (
              filteredTemplates.map(template => (
                <motion.div
                  key={template.id}
                  layoutId={template.id}
                  onClick={() => setSelectedTemplate(template)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedTemplate?.id === template.id
                      ? 'bg-emerald-500/10 border-emerald-500/50 ring-1 ring-emerald-500/50'
                      : 'bg-card border-border hover:border-border/80'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-foreground">{template.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{template.description}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTemplate(template.id);
                      }}
                      className="p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-[10px] text-muted-foreground uppercase tracking-wider">
                    <span className="flex items-center gap-1">
                      <TagIcon size={12} className="text-emerald-500" />
                      {template.tags.length} 标签
                    </span>
                    <span>{new Date(template.createdAt).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Template Detail */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedTemplate ? (
              <motion.div
                key={selectedTemplate.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col h-full min-h-[500px]"
              >
                <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{selectedTemplate.name}</h3>
                    <p className="text-muted-foreground text-sm">{selectedTemplate.description}</p>
                  </div>
                  <button
                    onClick={() => setIsApplyModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all font-bold shadow-lg shadow-emerald-900/20"
                  >
                    <ArrowRight size={18} />
                    应用到从站
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-6">
                  <div className="space-y-6">
                    {/* Tags Summary */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {['holding', 'input', 'coil', 'discrete'].map(type => {
                        const count = selectedTemplate.tags.filter(t => t.type === type).length;
                        return (
                          <div key={type} className="bg-background p-3 rounded-xl border border-border">
                            <div className="text-[10px] text-muted-foreground uppercase font-bold mb-1">{type}</div>
                            <div className="text-xl font-bold text-foreground">{count}</div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Tags List */}
                    <div>
                      <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                        <TagIcon size={14} />
                        标签列表 (Tags)
                      </h4>
                      <div className="bg-background rounded-xl border border-border overflow-hidden">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-muted text-muted-foreground">
                            <tr>
                              <th className="px-4 py-2 font-medium">类型</th>
                              <th className="px-4 py-2 font-medium">地址</th>
                              <th className="px-4 py-2 font-medium">分组</th>
                              <th className="px-4 py-2 font-medium">名称</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {selectedTemplate.tags.length === 0 ? (
                              <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground italic">此模板暂无标签</td>
                              </tr>
                            ) : (
                              selectedTemplate.tags.map(tag => (
                                <tr key={tag.id} className="hover:bg-muted/50">
                                  <td className="px-4 py-2">
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${
                                      tag.type === 'holding' ? 'bg-emerald-500/10 text-emerald-500' :
                                      tag.type === 'input' ? 'bg-blue-500/10 text-blue-500' :
                                      tag.type === 'coil' ? 'bg-orange-500/10 text-orange-500' :
                                      'bg-purple-500/10 text-purple-500'
                                    }`}>
                                      {tag.type}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2 font-mono text-muted-foreground">{tag.address}</td>
                                  <td className="px-4 py-2">
                                    {tag.group && (
                                      <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded uppercase font-bold">
                                        {tag.group}
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-4 py-2 text-foreground">{tag.name}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground bg-card/30 border border-dashed border-border rounded-2xl p-12">
                <LayoutTemplate size={64} className="mb-4 opacity-20" />
                <p className="text-lg font-medium">选择一个模板查看详情</p>
                <p className="text-sm mt-2">您可以从现有从站快速创建模板，或手动定义配置</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-border">
                <h3 className="text-xl font-bold text-foreground">新建资产模板</h3>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">模板名称</label>
                  <input
                    autoFocus
                    type="text"
                    value={newTemplateName}
                    onChange={(e) => setNewTemplateName(e.target.value)}
                    placeholder="例如：标准电机模板"
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">复制自现有从站 (可选)</label>
                  <select
                    value={sourceSlaveId}
                    onChange={(e) => setSourceSlaveId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  >
                    <option value="">不复制 (空模板)</option>
                    {slaves.map(s => (
                      <option key={s.unitId} value={s.unitId}>从站 {s.unitId} - {s.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="p-6 bg-muted/30 flex gap-3">
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-muted hover:bg-muted/80 text-foreground rounded-xl transition-colors font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateTemplate}
                  disabled={!newTemplateName.trim()}
                  className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors font-medium"
                >
                  创建模板
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Apply Modal */}
      <AnimatePresence>
        {isApplyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsApplyModalOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-border">
                <h3 className="text-xl font-bold text-foreground">应用模板: {selectedTemplate?.name}</h3>
                <p className="text-muted-foreground text-xs mt-1">警告：应用模板将覆盖目标从站的所有现有标签配置。</p>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">选择目标从站</label>
                  <select
                    value={targetSlaveId}
                    onChange={(e) => setTargetSlaveId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  >
                    <option value="">请选择...</option>
                    {slaves.map(s => (
                      <option key={s.unitId} value={s.unitId}>从站 {s.unitId} - {s.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="p-6 bg-muted/30 flex gap-3">
                <button
                  onClick={() => setIsApplyModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-muted hover:bg-muted/80 text-foreground rounded-xl transition-colors font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleApplyTemplate}
                  disabled={targetSlaveId === ''}
                  className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors font-bold"
                >
                  确认应用
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
