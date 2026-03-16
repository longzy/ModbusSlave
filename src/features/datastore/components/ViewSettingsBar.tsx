import React from 'react';
import { Settings2 } from 'lucide-react';
import { Input, Select } from '../../../components/ui';
import { DataType, Endianness } from '../../../utils/modbusUtils';

interface ViewSettingsBarProps {
  startAddress: number;
  setStartAddress: (val: number) => void;
  dataLength: number;
  setDataLength: (val: number) => void;
  activeTab: string;
  dataType: DataType;
  setDataType: (val: DataType) => void;
  endianness: Endianness;
  setEndianness: (val: Endianness) => void;
}

export const ViewSettingsBar = ({
  startAddress,
  setStartAddress,
  dataLength,
  setDataLength,
  activeTab,
  dataType,
  setDataType,
  endianness,
  setEndianness
}: ViewSettingsBarProps) => {
  const isRegister = activeTab === 'holding' || activeTab === 'input';

  return (
    <div className="flex flex-col xl:flex-row xl:items-center gap-4 p-4 bg-muted/30 border border-border rounded-xl">
      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider shrink-0">
        <Settings2 size={14} /> 视图与解析设置
      </div>
      
      <div className="hidden xl:block h-4 w-px bg-border shrink-0" />
      
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">起始地址:</span>
          <Input 
            type="number" 
            min="0"
            max="65535"
            value={startAddress}
            onChange={(e) => setStartAddress(Math.max(0, parseInt(e.target.value) || 0))}
            className="w-24 px-3 py-1.5 text-xs"
            fullWidth={false}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">数据长度:</span>
          <Input 
            type="number" 
            min="1"
            max="1000"
            value={dataLength}
            onChange={(e) => setDataLength(Math.min(1000, Math.max(1, parseInt(e.target.value) || 100)))}
            className="w-24 px-3 py-1.5 text-xs"
            fullWidth={false}
          />
        </div>

        {isRegister && (
          <>
            <div className="hidden sm:block h-4 w-px bg-border shrink-0" />
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground whitespace-nowrap">数据类型:</span>
              <Select 
                value={dataType}
                onChange={(e) => setDataType(e.target.value as DataType)}
                className="px-3 py-1.5 text-xs"
                fullWidth={false}
              >
                <option value="Int16">Int16 (1 Reg)</option>
                <option value="Uint16">Uint16 (1 Reg)</option>
                <option value="Int32">Int32 (2 Regs)</option>
                <option value="Uint32">Uint32 (2 Regs)</option>
                <option value="Float32">Float32 (2 Regs)</option>
              </Select>
            </div>
            {['Int32', 'Uint32', 'Float32'].includes(dataType) && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground whitespace-nowrap">字节序:</span>
                <Select 
                  value={endianness}
                  onChange={(e) => setEndianness(e.target.value as Endianness)}
                  className="px-3 py-1.5 text-xs"
                  fullWidth={false}
                >
                  <option value="ABCD">Big Endian (ABCD)</option>
                  <option value="DCBA">Little Endian (DCBA)</option>
                  <option value="BADC">Mid-Big Endian (BADC)</option>
                  <option value="CDAB">Mid-Little Endian (CDAB)</option>
                </Select>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

