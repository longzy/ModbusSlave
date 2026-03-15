import React from 'react';
import { Users, Activity, Clock, AlertTriangle } from 'lucide-react';
import { ModbusStats } from '../hooks/useModbusSocket';

interface CommStatsBoardProps {
  stats: ModbusStats;
}

export const CommStatsBoard = ({ stats }: CommStatsBoardProps) => {
  return (
    <div className="flex items-center gap-8">
      <div className="group flex items-center gap-3 transition-all">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20 transition-all">
          <Users size={14} className="text-emerald-500" />
        </div>
        <div>
          <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.15em] leading-none mb-1.5">连接数</div>
          <div className="text-sm font-black text-emerald-500 leading-none tabular-nums">{stats.connectedClients}</div>
        </div>
      </div>

      <div className="flex items-center gap-3 group transition-all">
        <div className="w-8 h-8 rounded-lg bg-blue-500/5 border border-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/10 group-hover:border-blue-500/20 transition-all">
          <Activity size={14} className="text-blue-500" />
        </div>
        <div>
          <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.15em] leading-none mb-1.5">吞吐量</div>
          <div className="text-sm font-black text-blue-500 leading-none tabular-nums">
            {stats.reqsPerSecond} <span className="text-[9px] text-muted-foreground/40 font-bold ml-0.5">REQ/S</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 group transition-all">
        <div className="w-8 h-8 rounded-lg bg-purple-500/5 border border-purple-500/10 flex items-center justify-center group-hover:bg-purple-500/10 group-hover:border-purple-500/20 transition-all">
          <Clock size={14} className="text-purple-500" />
        </div>
        <div>
          <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.15em] leading-none mb-1.5">延迟</div>
          <div className="text-sm font-black text-purple-500 leading-none tabular-nums">
            {stats.avgLatency} <span className="text-[9px] text-muted-foreground/40 font-bold ml-0.5">MS</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 group transition-all">
        <div className="w-8 h-8 rounded-lg bg-red-500/5 border border-red-500/10 flex items-center justify-center group-hover:bg-red-500/10 group-hover:border-red-500/20 transition-all">
          <AlertTriangle size={14} className="text-red-500" />
        </div>
        <div>
          <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.15em] leading-none mb-1.5">异常</div>
          <div className="text-sm font-black text-red-500 leading-none tabular-nums">
            {stats.errorRate}<span className="text-[9px] text-muted-foreground/40 font-bold ml-0.5">%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
