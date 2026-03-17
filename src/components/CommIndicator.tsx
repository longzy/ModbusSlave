import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Activity, Clock, AlertTriangle, Monitor, Signal, ChevronDown, History } from 'lucide-react';
import { ModbusStats, ModbusClient, ModbusActivity } from '../hooks/useModbusSocket';

interface CommIndicatorProps {
  stats: ModbusStats;
  clients: ModbusClient[];
  lastActivity: ModbusActivity | null;
}

export const CommIndicator = ({ stats, clients, lastActivity }: CommIndicatorProps) => {
  const [showClients, setShowClients] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (lastActivity) {
      setIsBlinking(true);
      const timer = setTimeout(() => setIsBlinking(false), 150);
      return () => clearTimeout(timer);
    }
  }, [lastActivity]);

  return (
    <div className="flex items-center gap-6">
      {/* Activity Indicator */}
      <div className="flex items-center gap-4 px-3 py-1.5 bg-muted/30 rounded-full border border-border/50">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className={`w-2 h-2 rounded-full transition-colors duration-150 ${isBlinking ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' : 'bg-emerald-900/50'}`} />
            {isBlinking && (
              <motion.div
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 2.5, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-emerald-400 rounded-full"
              />
            )}
          </div>
          <span className="text-[10px] font-bold text-muted-foreground tracking-wider">TX/RX</span>
        </div>
        
        <div className="w-px h-3 bg-border/50" />
        
        <div className="flex items-center gap-1.5">
          <Activity size={12} className="text-blue-500" />
          <span className="text-xs font-black tabular-nums">{stats.reqsPerSecond}</span>
          <span className="text-[9px] font-bold text-muted-foreground/50">R/S</span>
        </div>
      </div>

      {/* Clients Dropdown */}
      <div className="relative">
        <button
          onClick={() => setShowClients(!showClients)}
          className={`group flex items-center gap-3 px-3 py-1.5 rounded-lg transition-all ${showClients ? 'bg-emerald-500/10 border-emerald-500/30' : 'hover:bg-muted/50 border-transparent'} border`}
        >
          <div className={`w-7 h-7 rounded-md flex items-center justify-center transition-all ${showClients ? 'bg-emerald-500/20' : 'bg-emerald-500/5 group-hover:bg-emerald-500/10'}`}>
            <Users size={14} className="text-emerald-500" />
          </div>
          <div className="text-left">
            <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-wider leading-none mb-1">客户端</div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black text-emerald-500 leading-none tabular-nums">{clients.length}</span>
              <ChevronDown size={10} className={`text-muted-foreground/40 transition-transform duration-200 ${showClients ? 'rotate-180' : ''}`} />
            </div>
          </div>
        </button>

        <AnimatePresence>
          {showClients && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowClients(false)} />
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-72 bg-card border border-border shadow-2xl rounded-xl z-50 overflow-hidden"
              >
                <div className="p-4 border-bottom border-border bg-muted/30">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">已连接客户端</h3>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[9px] font-bold">{clients.length} ACTIVE</span>
                  </div>
                </div>
                
                <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                  {clients.length === 0 ? (
                    <div className="py-8 text-center">
                      <Signal size={24} className="mx-auto text-muted-foreground/20 mb-2" />
                      <p className="text-xs text-muted-foreground/50 font-medium">暂无活跃连接</p>
                    </div>
                  ) : (
                    clients.map((client) => (
                      <div key={client.id} className="p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50 group">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                            <span className="text-xs font-bold tabular-nums">{client.address}</span>
                          </div>
                          <span className="text-[10px] font-mono text-muted-foreground/50">:{client.port}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground/60">
                          <div className="flex items-center gap-1">
                            <Clock size={10} />
                            <span>{new Date(client.connectTime).toLocaleTimeString()}</span>
                          </div>
                          <div className="px-1.5 py-0.5 rounded bg-muted text-[9px] font-mono">ID: {client.id.split(':').pop()}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {lastActivity && (
                  <div className="p-3 bg-muted/50 border-t border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <History size={12} className="text-muted-foreground" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">最近活动</span>
                    </div>
                    <div className="flex items-center justify-between bg-card/50 p-2 rounded border border-border/50">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-blue-500 uppercase">{lastActivity.type}</span>
                        <span className="text-[9px] text-muted-foreground font-mono">Addr: {lastActivity.address}</span>
                      </div>
                      <span className="text-[9px] text-muted-foreground/40 font-mono">
                        {new Date(lastActivity.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Latency & Error */}
      <div className="flex items-center gap-6 pl-2 border-l border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/5 border border-purple-500/10 flex items-center justify-center">
            <Clock size={14} className="text-purple-500" />
          </div>
          <div>
            <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-wider leading-none mb-1">延迟</div>
            <div className="text-sm font-black text-purple-500 leading-none tabular-nums">
              {stats.avgLatency} <span className="text-[9px] text-muted-foreground/40 font-bold ml-0.5">MS</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-500/5 border border-red-500/10 flex items-center justify-center">
            <AlertTriangle size={14} className="text-red-500" />
          </div>
          <div>
            <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-wider leading-none mb-1">异常</div>
            <div className="text-sm font-black text-red-500 leading-none tabular-nums">
              {stats.errorRate}<span className="text-[9px] text-muted-foreground/40 font-bold ml-0.5">%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
