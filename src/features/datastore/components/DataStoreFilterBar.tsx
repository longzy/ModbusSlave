import React from 'react';
import { Search, Filter, Tag as TagIcon, Plus, Layers } from 'lucide-react';
import { Input, Select, Button, DropdownButton, DropdownItem } from '../../../components/ui';

interface DataStoreFilterBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedGroup: string;
  setSelectedGroup: (group: string) => void;
  groups: string[];
  filterSimulated: boolean;
  setFilterSimulated: (filter: boolean) => void;
  filterWatchlist: boolean;
  setFilterWatchlist: (filter: boolean) => void;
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
  filterWatchlist,
  setFilterWatchlist,
  onBatchTag,
  onBatchFill
}: DataStoreFilterBarProps) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 lg:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground z-10" size={16} />
          <Input 
            type="text" 
            placeholder="搜索地址、别名或分组..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
          className="w-auto min-w-[120px]"
          fullWidth={false}
        >
          <option value="all">所有分组</option>
          {groups.map(g => (
            <option key={g} value={g}>{g}</option>
          ))}
        </Select>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setFilterSimulated(!filterSimulated)}
            variant={filterSimulated ? 'primary' : 'outline'}
            className={`flex items-center gap-2 ${filterSimulated ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/20' : ''}`}
          >
            <Filter size={16} />
            仅仿真
          </Button>

          <Button
            onClick={() => setFilterWatchlist(!filterWatchlist)}
            variant={filterWatchlist ? 'primary' : 'outline'}
            className={`flex items-center gap-2 ${filterWatchlist ? 'bg-amber-500/10 border-amber-500/50 text-amber-500 hover:bg-amber-500/20' : ''}`}
          >
            <TagIcon size={16} />
            关注列表
          </Button>
        </div>
      </div>

      <DropdownButton
        label="批量操作"
        icon={<Layers size={16} />}
        variant="primary"
      >
        <DropdownItem
          icon={<Plus size={16} className="text-emerald-500" />}
          onClick={() => {
            onBatchFill();
          }}
        >
          批量填充数值
        </DropdownItem>
        <DropdownItem
          icon={<TagIcon size={16} className="text-blue-500" />}
          onClick={() => {
            onBatchTag();
          }}
        >
          批量设置标签
        </DropdownItem>
      </DropdownButton>
    </div>
  );
};

