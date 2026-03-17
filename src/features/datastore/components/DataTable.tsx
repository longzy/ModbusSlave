import React from 'react';
import { Tag as TagIcon, LineChart, Star } from 'lucide-react';
import { Tag } from '../../../types/modbus';
import { DataType } from '../../../utils/modbusUtils';

interface DataTableProps {
  activeTab: string;
  filteredData: any[];
  dataType: DataType;
  watchedAddresses: number[];
  onToggleWatch: (address: number) => void;
  editingCell: { type: string, address: number } | null;
  setEditingCell: (val: { type: string, address: number } | null) => void;
  editValue: string;
  setEditValue: (val: string) => void;
  handleUpdate: (address: number, value: string) => void;
  editingTag: { type: string, address: number } | null;
  setEditingTag: (val: { type: string, address: number } | null) => void;
  editTagValue: string;
  setEditTagValue: (val: string) => void;
  handleUpdateTag: (address: number, name: string) => void;
  editingGroup: { type: string, address: number } | null;
  setEditingGroup: (val: { type: string, address: number } | null) => void;
  editGroupValue: string;
  setEditGroupValue: (val: string) => void;
  handleUpdateGroup: (address: number, group: string) => void;
}

export const DataTable = ({
  activeTab,
  filteredData,
  dataType,
  watchedAddresses,
  onToggleWatch,
  editingCell,
  setEditingCell,
  editValue,
  setEditValue,
  handleUpdate,
  editingTag,
  setEditingTag,
  editTagValue,
  setEditTagValue,
  handleUpdateTag,
  editingGroup,
  setEditingGroup,
  editGroupValue,
  setEditGroupValue,
  handleUpdateGroup
}: DataTableProps) => {
  const isRegister = activeTab === 'holding' || activeTab === 'input';

  return (
    <div className="max-h-[600px] overflow-y-auto border border-border rounded-xl custom-scrollbar">
      <table className="w-full text-left text-sm table-fixed">
        <thead className="bg-muted text-muted-foreground sticky top-0">
          <tr>
            <th className="px-4 py-2 font-medium w-20">地址</th>
            <th className="px-4 py-2 font-medium w-40">分组 (Group)</th>
            <th className="px-4 py-2 font-medium w-40">别名 (Tag)</th>
            <th className="px-4 py-2 font-medium w-40">数值 ({isRegister ? dataType : 'Boolean'})</th>
            <th className="px-4 py-2 font-medium w-24">状态</th>
            <th className="px-4 py-2 font-medium text-right w-20">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {filteredData.map((reg) => (
            <tr 
              key={reg.address} 
              className={`hover:bg-muted/30 transition-colors group cursor-pointer ${watchedAddresses.includes(reg.address) ? 'bg-amber-500/5' : ''}`}
              onClick={() => {
                if (activeTab === 'input' || activeTab === 'discrete') return;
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
                    {reg.tag?.name ? (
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
                {editingCell?.address === reg.address && editingCell?.type === activeTab ? (
                  <input
                    autoFocus
                    type="number"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleUpdate(reg.address, editValue)}
                    onKeyDown={(e) => e.key === 'Enter' && handleUpdate(reg.address, editValue)}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-background border border-border text-foreground rounded px-2 py-0.5 w-full outline-none text-xs font-mono"
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <span className={`font-mono font-bold ${isRegister ? 'text-foreground' : (reg.value ? 'text-emerald-500' : 'text-red-500')}`}>
                      {isRegister ? reg.value : (reg.value ? 'ON' : 'OFF')}
                    </span>
                    {isRegister && <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">({reg.hex})</span>}
                  </div>
                )}
              </td>
              <td className="px-4 py-3">
                {reg.hasRule && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                    仿真中
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWatch(reg.address);
                    }}
                    className={`p-1.5 rounded-lg transition-all ${
                      watchedAddresses.includes(reg.address)
                        ? 'bg-amber-500 text-white'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                    title="加入关注列表"
                  >
                    <Star size={14} fill={watchedAddresses.includes(reg.address) ? "currentColor" : "none"} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // This is for trend chart, but we can reuse the same logic or separate it.
                      // For now, let's keep it as is or link it to watchlist.
                    }}
                    className="p-1.5 rounded-lg transition-all text-muted-foreground hover:bg-muted hover:text-foreground"
                    title="查看趋势"
                  >
                    <LineChart size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
