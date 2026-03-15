import React from 'react';
import { Hash, Activity, Binary, LucideIcon } from 'lucide-react';

export type TabType = 'holding' | 'input' | 'coil' | 'discrete';

interface TabConfig {
  id: TabType;
  label: string;
  icon: LucideIcon;
  color: string;
}

interface DataStoreTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const DataStoreTabs = ({ activeTab, onTabChange }: DataStoreTabsProps) => {
  const tabs: TabConfig[] = [
    { id: 'holding', label: '保持寄存器', icon: Hash, color: 'text-blue-400' },
    { id: 'input', label: '输入寄存器', icon: Activity, color: 'text-purple-400' },
    { id: 'coil', label: '线圈', icon: Binary, color: 'text-emerald-400' },
    { id: 'discrete', label: '离散输入', icon: Activity, color: 'text-orange-400' },
  ];

  return (
    <div className="flex p-1 bg-card border border-border rounded-xl w-fit transition-colors duration-300">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === tab.id 
              ? 'bg-muted text-foreground shadow-sm' 
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <tab.icon size={16} className={activeTab === tab.id ? tab.color : ''} />
          {tab.label}
        </button>
      ))}
    </div>
  );
};
