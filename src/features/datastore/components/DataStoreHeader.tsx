import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileJson, FileSpreadsheet, ChevronDown, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DataStoreHeaderProps {
  slaveName: string;
  unitId: number;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportJson: () => void;
  onExportCsv: () => void;
}

export const DataStoreHeader = ({ 
  slaveName, 
  unitId, 
  onImport, 
  onExportJson, 
  onExportCsv 
}: DataStoreHeaderProps) => {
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
    <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="text-3xl font-bold tracking-tight truncate text-foreground">数据存储: {slaveName}</h2>
        <p className="text-muted-foreground mt-1 truncate">查看和编辑单元 ID {unitId} 的多类型 Modbus 数据。</p>
      </div>
      
      <div className="relative" ref={dropdownRef}>
        <button 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-card border border-border hover:bg-muted rounded-xl text-sm font-medium transition-all text-foreground"
        >
          <Database size={16} />
          数据管理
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
              <input 
                type="file" 
                id="import-file" 
                className="hidden" 
                accept=".json,.csv"
                onChange={(e) => {
                  onImport(e);
                  setIsDropdownOpen(false);
                }}
              />
              <label 
                htmlFor="import-file"
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left cursor-pointer"
              >
                <Upload size={16} className="text-emerald-500" />
                导入配置
              </label>
              
              <button 
                onClick={() => {
                  onExportJson();
                  setIsDropdownOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left border-t border-border"
              >
                <FileJson size={16} className="text-blue-500" />
                导出 JSON
              </button>
              
              <button 
                onClick={() => {
                  onExportCsv();
                  setIsDropdownOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left border-t border-border"
              >
                <FileSpreadsheet size={16} className="text-purple-500" />
                导出 CSV
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
