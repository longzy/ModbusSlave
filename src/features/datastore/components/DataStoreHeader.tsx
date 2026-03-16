import React from 'react';
import { Upload, FileJson, FileSpreadsheet, Database } from 'lucide-react';
import { DropdownButton, DropdownItem } from '../../../components/ui';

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
  return (
    <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="text-2xl font-bold tracking-tight truncate text-foreground">数据存储: {slaveName}</h2>
        <p className="text-muted-foreground mt-1 truncate">查看和编辑单元 ID {unitId} 的多类型 Modbus 数据。</p>
      </div>
      
      <DropdownButton
        label="数据管理"
        icon={<Database size={16} />}
        variant="outline"
      >
        <input 
          type="file" 
          id="import-file" 
          className="hidden" 
          accept=".json,.csv"
          onChange={(e) => {
            onImport(e);
          }}
        />
        <label 
          htmlFor="import-file"
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left cursor-pointer"
        >
          <Upload size={16} className="text-emerald-500" />
          导入配置
        </label>
        
        <DropdownItem 
          icon={<FileJson size={16} className="text-blue-500" />}
          onClick={() => {
            onExportJson();
          }}
        >
          导出 JSON
        </DropdownItem>
        
        <DropdownItem 
          icon={<FileSpreadsheet size={16} className="text-purple-500" />}
          onClick={() => {
            onExportCsv();
          }}
        >
          导出 CSV
        </DropdownItem>
      </DropdownButton>
    </header>
  );
};

