import React from 'react';
import { LineChart, Tag as TagIcon, Star } from 'lucide-react';

interface BitGridProps {
  activeTab: string;
  filteredData: any[];
  watchedAddresses: number[];
  onToggleWatch: (address: number) => void;
  onUpdate: (type: string, address: number, value: number) => void;
  editingTag: { type: string, address: number } | null;
  setEditingTag: (val: { type: string, address: number } | null) => void;
  editTagValue: string;
  setEditTagValue: (val: string) => void;
  handleUpdateTag: (address: number, name: string) => void;
}

export const BitGrid = ({
  activeTab,
  filteredData,
  watchedAddresses,
  onToggleWatch,
  onUpdate,
  editingTag,
  setEditingTag,
  editTagValue,
  setEditTagValue,
  handleUpdateTag
}: BitGridProps) => {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3 max-h-[600px] overflow-y-auto p-2 custom-scrollbar">
      {filteredData.map((item) => (
        <div key={item.address} className="relative group/btn">
          <button
            disabled={activeTab === 'discrete'}
            onClick={() => onUpdate(activeTab, item.address, item.value ? 0 : 1)}
            className={`w-full aspect-square rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
              item.value 
                ? activeTab === 'coil' 
                  ? 'bg-emerald-500 border-emerald-400 text-black shadow-lg shadow-emerald-500/20' 
                  : 'bg-orange-500 border-orange-400 text-black shadow-lg shadow-orange-500/20'
                : 'bg-card border-border text-muted-foreground hover:border-accent'
            } ${activeTab === 'discrete' ? 'cursor-default' : 'cursor-pointer'}`}
          >
            <span className="text-[10px] font-bold opacity-50">{item.address}</span>
            <span className="text-xs font-black">{item.value ? 'ON' : 'OFF'}</span>
          </button>
          
          {/* Tag Overlay for Bits */}
          {item.tag && (
            <div className="absolute -top-1 -right-1 bg-popover border border-border rounded px-1.5 py-0.5 text-[8px] font-bold text-emerald-400 shadow-xl pointer-events-none">
              {item.tag.name}
            </div>
          )}
          
          {/* Watch Trigger */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatch(item.address);
            }}
            className={`absolute top-1 left-1 p-1 rounded transition-opacity ${
              watchedAddresses.includes(item.address) 
                ? 'bg-amber-500/20 text-amber-500 opacity-100' 
                : 'bg-background/50 text-muted-foreground opacity-0 group-hover/btn:opacity-100'
            }`}
            title="加入关注列表"
          >
            <Star size={8} fill={watchedAddresses.includes(item.address) ? "currentColor" : "none"} />
          </button>

          {/* Tag Edit Trigger */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setEditingTag({ type: activeTab, address: item.address });
              setEditTagValue(item.tag?.name || '');
            }}
            className="absolute bottom-1 right-1 p-1 bg-background/50 rounded opacity-0 group-hover/btn:opacity-100 transition-opacity"
          >
            <TagIcon size={8} className="text-muted-foreground" />
          </button>

          {editingTag?.address === item.address && editingTag?.type === activeTab && (
            <div className="absolute inset-0 z-10 bg-card rounded-xl p-2 flex flex-col gap-2">
              <input
                autoFocus
                type="text"
                value={editTagValue}
                onChange={(e) => setEditTagValue(e.target.value)}
                onBlur={() => handleUpdateTag(item.address, editTagValue)}
                onKeyDown={(e) => e.key === 'Enter' && handleUpdateTag(item.address, editTagValue)}
                className="w-full bg-background border border-border text-foreground rounded px-1 py-0.5 text-[10px] outline-none"
                placeholder="别名..."
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
