import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Trash2, Download, ChevronRight, ChevronDown, Binary, Info } from 'lucide-react';
import { LogEntry } from '../../hooks/useModbusSocket';

interface LogsViewProps {
  logs: LogEntry[];
}

export const LogsView = ({ logs }: LogsViewProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expandedLog, setExpandedLog] = useState<number | null>(null);

  useEffect(() => {
    if (scrollRef.current && expandedLog === null) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, expandedLog]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'INFO': return 'text-emerald-400';
      case 'WARN': return 'text-amber-400';
      case 'ERROR': return 'text-red-400';
      case 'DEBUG': return 'text-blue-400';
      default: return 'text-muted-foreground';
    }
  };

  const downloadLogs = () => {
    const content = logs.map(l => `[${l.timestamp}] ${l.level} [${l.source}] ${l.message}`).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `modbus-gateway-logs-${new Date().toISOString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getFunctionCodeName = (code: number) => {
    const names: Record<number, string> = {
      1: 'Read Coils (0x01)',
      2: 'Read Discrete Inputs (0x02)',
      3: 'Read Holding Registers (0x03)',
      4: 'Read Input Registers (0x04)',
      5: 'Write Single Coil (0x05)',
      6: 'Write Single Register (0x06)',
      15: 'Write Multiple Coils (0x0F)',
      16: 'Write Multiple Registers (0x10)',
    };
    return names[code] || `Unknown (0x${code.toString(16).toUpperCase().padStart(2, '0')})`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="h-full flex flex-col space-y-4"
    >
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">系统日志</h2>
          <p className="text-muted-foreground mt-1">实时监控 Modbus 通讯与仿真引擎状态。</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={downloadLogs}
            className="flex items-center gap-2 px-3 py-1.5 bg-card border border-border hover:bg-accent text-muted-foreground rounded-lg text-sm transition-colors"
          >
            <Download size={16} />
            导出日志
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 bg-card border border-border rounded-2xl overflow-hidden flex flex-col font-mono text-xs">
        <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Terminal size={14} />
            <span>GATEWAY TERMINAL</span>
          </div>
          <div className="text-[10px] text-muted-foreground/60">
            {logs.length} 条记录 | 点击报文查看协议树
          </div>
        </div>
        
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar"
        >
          {logs.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground/30 italic">
              等待日志输入...
            </div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="flex flex-col">
                <div 
                  onClick={() => log.details ? setExpandedLog(expandedLog === i ? null : i) : null}
                  className={`group flex gap-3 hover:bg-accent/50 py-1 px-2 rounded transition-colors cursor-pointer ${expandedLog === i ? 'bg-accent' : ''}`}
                >
                  <span className="text-muted-foreground/60 shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className={`font-bold shrink-0 w-12 ${getLevelColor(log.level)}`}>
                    {log.level}
                  </span>
                  <span className="text-muted-foreground shrink-0 w-24 truncate">
                    [{log.source}]
                  </span>
                  <span className="text-foreground break-all flex-1">
                    {log.message}
                  </span>
                  {log.details && (
                    <div className="text-muted-foreground/40 group-hover:text-emerald-500 transition-colors">
                      {expandedLog === i ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </div>
                  )}
                </div>
                
                <AnimatePresence>
                  {expandedLog === i && log.details && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden bg-muted/30 border-l-2 border-emerald-500/30 ml-4 my-1"
                    >
                      <div className="p-4 space-y-3">
                        <div className="flex items-center gap-2 text-emerald-500/80 mb-2">
                          <Binary size={14} />
                          <span className="text-[10px] font-bold uppercase tracking-wider">协议树解析 (Protocol Tree)</span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-[11px]">
                          <div className="flex justify-between border-b border-border/50 pb-1">
                            <span className="text-muted-foreground">传输协议</span>
                            <span className="text-foreground font-bold">{log.details.protocol || 'Unknown'}</span>
                          </div>
                          <div className="flex justify-between border-b border-border/50 pb-1">
                            <span className="text-muted-foreground">单元 ID (Unit ID)</span>
                            <span className="text-emerald-400 font-bold">{log.details.unitId}</span>
                          </div>
                          <div className="flex justify-between border-b border-border/50 pb-1">
                            <span className="text-muted-foreground">功能码 (Function)</span>
                            <span className="text-blue-400 font-bold">{getFunctionCodeName(log.details.functionCode)}</span>
                          </div>
                          <div className="flex justify-between border-b border-border/50 pb-1">
                            <span className="text-muted-foreground">起始地址 (Address)</span>
                            <span className="text-amber-400 font-bold">{log.details.address} (0x{log.details.address.toString(16).toUpperCase().padStart(4, '0')})</span>
                          </div>
                          {log.details.quantity !== undefined && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">数量 (Quantity)</span>
                              <span className="text-foreground font-bold">{log.details.quantity}</span>
                            </div>
                          )}
                          {log.details.value !== undefined && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">写入值 (Value)</span>
                              <span className="text-emerald-400 font-bold">{log.details.value}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-4 p-2 bg-background/50 rounded border border-border">
                          <div className="flex items-center gap-2 text-muted-foreground/60 mb-1">
                            <Info size={10} />
                            <span className="text-[9px] uppercase">原始报文摘要</span>
                          </div>
                          <code className="text-[10px] text-muted-foreground break-all flex flex-wrap gap-1">
                            {log.details.protocol === 'TCP' ? (
                              <>
                                <span className="text-muted-foreground/40" title="Transaction ID (2 bytes) | Protocol ID (2 bytes) | Length (2 bytes) | Unit ID (1 byte)">[MBAP Header]</span>
                                <span className="text-blue-500" title="Function Code (1 byte)">[{log.details.functionCode.toString(16).padStart(2, '0')}]</span>
                                <span className="text-amber-500" title="Data">
                                  [{log.details.address.toString(16).padStart(4, '0')} 
                                  {log.details.quantity !== undefined ? ` ${log.details.quantity.toString(16).padStart(4, '0')}` : ''}
                                  {log.details.value !== undefined ? ` ${log.details.value.toString(16).padStart(4, '0')}` : ''}]
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="text-emerald-500" title="Unit ID (1 byte)">[{log.details.unitId.toString(16).padStart(2, '0')}]</span>
                                <span className="text-blue-500" title="Function Code (1 byte)">[{log.details.functionCode.toString(16).padStart(2, '0')}]</span>
                                <span className="text-amber-500" title="Data">
                                  [{log.details.address.toString(16).padStart(4, '0')} 
                                  {log.details.quantity !== undefined ? ` ${log.details.quantity.toString(16).padStart(4, '0')}` : ''}
                                  {log.details.value !== undefined ? ` ${log.details.value.toString(16).padStart(4, '0')}` : ''}]
                                </span>
                                <span className="text-muted-foreground/40" title="CRC (2 bytes)">[CRC]</span>
                              </>
                            )}
                          </code>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};
