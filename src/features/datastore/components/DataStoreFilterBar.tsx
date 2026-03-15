import React, { useState, useRef, useEffect } from 'react';
import { Search, Filter, Tag as TagIcon, Plus, ChevronDown, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DataStoreFilterBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedGroup: string;
  setSelectedGroup: (group: string) => void;
  groups: string[];
  filterSimulated: boolean;
  setFilterSimulated: (filter: boolean) => void;
  onBatchTag: () => void;
  onBatchFill: () => void;
}

export const DataStoreFilterBar = ({
  searchQuery,
  setSearchQuery,
  selectedGroup,
  setSelectedGroup,
  groups,
  filterSimulated,
  setFilterSimulated,
  onBatchTag,
  onBatchFill
}: DataStoreFilterBarProps) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 lg:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input 
            type="text" 
            placeholder="搜索地址、别名或分组..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-emerald-500/50 transition-all"
          />
        </div>

        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
          className="bg-muted/50 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-emerald-500/50 transition-all"
        >
          <option value="all">所有分组</option>
          {groups.map(g => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <button
          onClick={() => setFilterSimulated(!filterSimulated)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            filterSimulated 
              ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' 
              : 'bg-muted/50 border-border text-muted-foreground hover:text-foreground'
          }`}
        >
          <Filter size={16} />
          仅仿真
        </button>
      </div>

      <div className="relative" ref={dropdownRef}>
        <button 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-sm font-medium transition-all"
        >
          <Layers size={16} />
          批量操作
          <ChevronDown size={14} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
            >
              <button
                onClick={() => {
                  onBatchFill();
                  setIsDropdownOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left"
              >
                <Plus size={16} className="text-emerald-500" />
                批量填充数值
              </button>
              <button
                onClick={() => {
                  onBatchTag();
                  setIsDropdownOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left border-t border-border"
              >
                <TagIcon size={16} className="text-blue-500" />
                批量设置标签
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
