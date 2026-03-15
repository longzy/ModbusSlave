import React from 'react';
import { Network, Cpu } from 'lucide-react';
import { Card } from '../../../components/ui/Layout';
import { ProtocolType } from '../../../types/modbus';

interface ProtocolSelectionProps {
  protocol: ProtocolType;
  onProtocolChange: (protocol: ProtocolType) => void;
}

export const ProtocolSelection = ({ protocol, onProtocolChange }: ProtocolSelectionProps) => (
  <Card title="通讯协议" subtitle="选择运行模式">
    <div className="grid grid-cols-2 gap-4">
      <button
        onClick={() => onProtocolChange('TCP')}
        className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all ${
          protocol === 'TCP'
            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
            : 'bg-card border-border text-muted-foreground hover:border-accent'
        }`}
      >
        <Network size={32} />
        <span className="font-bold">Modbus TCP</span>
      </button>
      <button
        onClick={() => onProtocolChange('RTU')}
        className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all ${
          protocol === 'RTU'
            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
            : 'bg-card border-border text-muted-foreground hover:border-accent'
        }`}
      >
        <Cpu size={32} />
        <span className="font-bold">Modbus RTU</span>
      </button>
    </div>
  </Card>
);
