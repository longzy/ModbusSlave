import React, { useRef, useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, 
  Trash2, 
  Download, 
  ChevronRight, 
  ChevronDown, 
  Binary, 
  Info, 
  Search, 
  Filter, 
  Pause, 
  Play, 
  ArrowDown,
  X
} from 'lucide-react';
import { LogEntry } from '../../hooks/useModbusSocket';

interface LogsViewProps {
  logs: LogEntry[];
}

export const LogsView = ({ logs: incomingLogs }: LogsViewProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expandedLog, setExpandedLog] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [localLogs, setLocalLogs] = useState<LogEntry[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<string[]>(['INFO', 'WARN', 'ERROR', 'DEBUG']);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);

  // Sync incoming logs to local state if not paused
  useEffect(() => {
    if (!isPaused) {
      setLocalLogs(incomingLogs);
    }
  }, [incomingLogs, isPaused]);

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current && autoScroll && expandedLog === null) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [localLogs, autoScroll, expandedLog]);

  const levels = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
  
  const sources = useMemo(() => {
    const s = new Set<string>();
    incomingLogs.forEach(l => s.add(l.source));
    return Array.from(s).sort();
  }, [incomingLogs]);

  const filteredLogs = useMemo(() => {
    return localLogs.filter(log => {
      const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           log.source.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLevel = selectedLevels.includes(log.level);
      const matchesSource = selectedSources.length === 0 || selectedSources.includes(log.source);
      return matchesSearch && matchesLevel && matchesSource;
    });
  }, [localLogs, searchTerm, selectedLevels, selectedSources]);

  const stats = useMemo(() => {
    return {
      INFO: localLogs.filter(l => l.level === 'INFO').length,
      WARN: localLogs.filter(l => l.level === 'WARN').length,
      ERROR: localLogs.filter(l => l.level === 'ERROR').length,
      DEBUG: localLogs.filter(l => l.level === 'DEBUG').length,
    };
  }, [localLogs]);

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
    const content = filteredLogs.map(l => `[${l.timestamp}] ${l.level} [${l.source}] ${l.message}`).join('\n');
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

  const toggleLevel = (level: string) => {
    setSelectedLevels(prev => 
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const parseHexDump = (hex: string, protocol: string) => {
    try {
      if (!hex || hex.length < 4) return {};
      
      const bytes = new Uint8Array(hex.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []);
      let unitId, functionCode, address, quantity, value;

      const readUInt16BE = (offset: number) => (bytes[offset] << 8) | bytes[offset + 1];

      if (protocol === 'TCP' && bytes.length >= 8) {
        // MBAP Header: TransID (2), ProtoID (2), Length (2), UnitID (1)
        unitId = bytes[6];
        functionCode = bytes[7];
        if (bytes.length >= 10) {
          address = readUInt16BE(8);
          if (functionCode === 5 || functionCode === 6) {
            value = readUInt16BE(10);
          } else if (functionCode === 15 || functionCode === 16) {
            quantity = readUInt16BE(10);
          } else if (functionCode <= 4) {
            quantity = readUInt16BE(10);
          }
        }
      } else if (protocol === 'RTU' && bytes.length >= 4) {
        unitId = bytes[0];
        functionCode = bytes[1];
        if (bytes.length >= 6) {
          address = readUInt16BE(2);
          if (functionCode === 5 || functionCode === 6) {
            value = readUInt16BE(4);
          } else if (functionCode === 15 || functionCode === 16) {
            quantity = readUInt16BE(4);
          } else if (functionCode <= 4) {
            quantity = readUInt16BE(4);
          }
        }
      }
      return { unitId, functionCode, address, quantity, value };
    } catch (e) {
      return {};
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="h-full flex flex-col space-y-4"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">系统日志</h2>
          <p className="text-muted-foreground mt-1">实时监控 Modbus 通讯与仿真引擎状态。</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
            <input 
              type="text"
              placeholder="搜索日志..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 bg-card border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 w-48 md:w-64"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X size={14} />
              </button>
            )}
          </div>
          
          <button 
            onClick={() => setIsPaused(!isPaused)}
            className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg text-sm transition-colors ${
              isPaused 
                ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' 
                : 'bg-card border-border hover:bg-accent text-muted-foreground'
            }`}
          >
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
            {isPaused ? '恢复' : '暂停'}
          </button>

          <button 
            onClick={downloadLogs}
            className="flex items-center gap-2 px-3 py-1.5 bg-card border border-border hover:bg-accent text-muted-foreground rounded-lg text-sm transition-colors"
          >
            <Download size={14} />
            导出
          </button>
          
          <button 
            onClick={() => setLocalLogs([])}
            className="flex items-center gap-2 px-3 py-1.5 bg-card border border-border hover:bg-red-500/10 hover:text-red-500 text-muted-foreground rounded-lg text-sm transition-colors"
          >
            <Trash2 size={14} />
            清空
          </button>
        </div>
      </header>

      {/* Filters & Stats Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-card border border-border rounded-xl">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-muted-foreground" />
            <span className="text-xs font-bold text-muted-foreground uppercase">级别:</span>
          </div>
          <div className="flex gap-1">
            {levels.map(level => (
              <button
                key={level}
                onClick={() => toggleLevel(level)}
                className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                  selectedLevels.includes(level)
                    ? getLevelColor(level).replace('text-', 'bg-').replace('-400', '-500/20') + ' ' + getLevelColor(level)
                    : 'bg-muted text-muted-foreground/40'
                }`}
              >
                {level} ({stats[level as keyof typeof stats]})
              </button>
            ))}
          </div>
          
          {sources.length > 1 && (
            <div className="flex items-center gap-2 ml-2">
              <span className="text-xs font-bold text-muted-foreground uppercase">来源:</span>
              <select 
                className="bg-muted border-none rounded px-2 py-1 text-[10px] focus:outline-none"
                value={selectedSources[0] || ''}
                onChange={(e) => setSelectedSources(e.target.value ? [e.target.value] : [])}
              >
                <option value="">全部来源</option>
                {sources.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setAutoScroll(!autoScroll)}
            className={`flex items-center gap-2 text-[10px] font-bold uppercase transition-colors ${
              autoScroll ? 'text-emerald-500' : 'text-muted-foreground'
            }`}
          >
            <ArrowDown size={12} className={autoScroll ? 'animate-bounce' : ''} />
            自动滚动: {autoScroll ? '开启' : '关闭'}
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 bg-card border border-border rounded-2xl overflow-hidden flex flex-col font-mono text-xs">
        <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Terminal size={14} />
            <span>GATEWAY TERMINAL</span>
            {isPaused && <span className="text-[10px] bg-amber-500/20 text-amber-500 px-1.5 rounded animate-pulse">已暂停更新</span>}
          </div>
          <div className="text-[10px] text-muted-foreground/60">
            显示 {filteredLogs.length} / {localLogs.length} 条记录 | 点击报文查看协议树
          </div>
        </div>
        
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar"
        >
          {filteredLogs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground/30 italic space-y-2">
              <Terminal size={32} className="opacity-50" />
              <span>暂无日志记录</span>
            </div>
          ) : (
            filteredLogs.map((log, i) => {
              const parsedHex = log.details?.hexDump ? parseHexDump(log.details.hexDump, log.details.protocol) : {};
              const displayDetails = { ...log.details, ...parsedHex };

              return (
              <div key={i} className="flex flex-col">
                <div 
                  onClick={() => log.details ? setExpandedLog(expandedLog === i ? null : i) : null}
                  className={`group flex gap-3 hover:bg-accent/50 py-1 px-2 rounded transition-colors cursor-pointer ${expandedLog === i ? 'bg-accent' : ''}`}
                >
                  <span className="text-muted-foreground/60 shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3 })}
                  </span>
                  <span className={`font-bold shrink-0 w-12 ${getLevelColor(log.level)}`}>
                    {log.level}
                  </span>
                  <span className="text-muted-foreground shrink-0 w-24 truncate" title={log.source}>
                    [{log.source}]
                  </span>
                  <span className="text-foreground break-all flex-1">
                    {log.details?.hexDump ? (
                      <span className="font-mono text-xs">
                        <span className="font-bold mr-2">{log.details.direction}:</span>
                        {(() => {
                          const hex = log.details.hexDump;
                          const bytes = hex.match(/.{1,2}/g) || [];
                          const proto = log.details.protocol;
                          
                          if (proto === 'TCP' && bytes.length >= 8) {
                            return (
                              <>
                                <span className="text-muted-foreground/40" title="MBAP Header">{bytes.slice(0, 6).join(' ')} </span>
                                <span className="text-emerald-500" title="Unit ID">{bytes[6]} </span>
                                <span className="text-blue-500" title="Function Code">{bytes[7]} </span>
                                {bytes.length >= 10 ? (
                                  <>
                                    <span className="text-amber-500" title="Address">{bytes.slice(8, 10).join(' ')} </span>
                                    <span className="text-foreground" title="Data">{bytes.slice(10).join(' ')}</span>
                                  </>
                                ) : (
                                  <span className="text-foreground" title="Data">{bytes.slice(8).join(' ')}</span>
                                )}
                              </>
                            );
                          } else if (proto === 'RTU' && bytes.length >= 4) {
                            return (
                              <>
                                <span className="text-emerald-500" title="Unit ID">{bytes[0]} </span>
                                <span className="text-blue-500" title="Function Code">{bytes[1]} </span>
                                {bytes.length >= 6 ? (
                                  <>
                                    <span className="text-amber-500" title="Address">{bytes.slice(2, 4).join(' ')} </span>
                                    <span className="text-foreground" title="Data">{bytes.slice(4, -2).join(' ')} </span>
                                  </>
                                ) : (
                                  <span className="text-foreground" title="Data">{bytes.slice(2, -2).join(' ')} </span>
                                )}
                                <span className="text-muted-foreground/40" title="CRC">{bytes.slice(-2).join(' ')}</span>
                              </>
                            );
                          }
                          return <span className="text-foreground tracking-widest">{bytes.join(' ')}</span>;
                        })()}
                      </span>
                    ) : (
                      log.message
                    )}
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
                            <span className="text-foreground font-bold">{displayDetails.protocol || 'Unknown'}</span>
                          </div>
                          {displayDetails.client && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">客户端 (Client)</span>
                              <span className="text-foreground font-bold">{displayDetails.client}</span>
                            </div>
                          )}
                          {displayDetails.direction && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">方向 (Direction)</span>
                              <span className={`font-bold ${displayDetails.direction === 'RX' ? 'text-blue-400' : 'text-emerald-400'}`}>
                                {displayDetails.direction}
                              </span>
                            </div>
                          )}
                          {displayDetails.unitId !== undefined && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">单元 ID (Unit ID)</span>
                              <span className="text-emerald-400 font-bold">{displayDetails.unitId}</span>
                            </div>
                          )}
                          {displayDetails.functionCode !== undefined && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">功能码 (Function)</span>
                              <span className="text-blue-400 font-bold">{getFunctionCodeName(displayDetails.functionCode)}</span>
                            </div>
                          )}
                          {displayDetails.address !== undefined && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">起始地址 (Address)</span>
                              <span className="text-amber-400 font-bold">{displayDetails.address} (0x{displayDetails.address.toString(16).toUpperCase().padStart(4, '0')})</span>
                            </div>
                          )}
                          {displayDetails.quantity !== undefined && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">数量 (Quantity)</span>
                              <span className="text-foreground font-bold">{displayDetails.quantity}</span>
                            </div>
                          )}
                          {displayDetails.value !== undefined && (
                            <div className="flex justify-between border-b border-border/50 pb-1">
                              <span className="text-muted-foreground">写入值 (Value)</span>
                              <span className="text-emerald-400 font-bold">{displayDetails.value}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-4 p-2 bg-background/50 rounded border border-border">
                          <div className="flex items-center justify-between gap-2 text-muted-foreground/60 mb-1">
                            <div className="flex items-center gap-2">
                              <Info size={10} />
                              <span className="text-[9px] uppercase">原始报文摘要</span>
                            </div>
                            <button 
                              onClick={() => {
                                const raw = displayDetails.hexDump || (displayDetails.protocol === 'TCP' 
                                  ? `[MBAP Header] [${displayDetails.functionCode?.toString(16).padStart(2, '0')}] [${displayDetails.address?.toString(16).padStart(4, '0')} ${displayDetails.quantity?.toString(16).padStart(4, '0') || ''}]`
                                  : `[${displayDetails.unitId?.toString(16).padStart(2, '0')}] [${displayDetails.functionCode?.toString(16).padStart(2, '0')}] [${displayDetails.address?.toString(16).padStart(4, '0')} ${displayDetails.quantity?.toString(16).padStart(4, '0') || ''}] [CRC]`);
                                navigator.clipboard.writeText(raw);
                              }}
                              className="text-[9px] hover:text-emerald-500 transition-colors flex items-center gap-1"
                            >
                              <Binary size={10} />
                              复制
                            </button>
                          </div>
                          <code className="text-[10px] text-muted-foreground break-all flex flex-wrap gap-1 font-mono">
                            {displayDetails.hexDump ? (
                              (() => {
                                const hex = displayDetails.hexDump;
                                const bytes = hex.match(/.{1,2}/g) || [];
                                const proto = displayDetails.protocol;
                                
                                if (proto === 'TCP' && bytes.length >= 8) {
                                  return (
                                    <>
                                      <span className="text-muted-foreground/40" title="MBAP Header">{bytes.slice(0, 6).join(' ')}</span>
                                      <span className="text-emerald-500" title="Unit ID">{bytes[6]}</span>
                                      <span className="text-blue-500" title="Function Code">{bytes[7]}</span>
                                      {bytes.length >= 10 ? (
                                        <>
                                          <span className="text-amber-500" title="Address">{bytes.slice(8, 10).join(' ')}</span>
                                          <span className="text-foreground" title="Data">{bytes.slice(10).join(' ')}</span>
                                        </>
                                      ) : (
                                        <span className="text-foreground" title="Data">{bytes.slice(8).join(' ')}</span>
                                      )}
                                    </>
                                  );
                                } else if (proto === 'RTU' && bytes.length >= 4) {
                                  return (
                                    <>
                                      <span className="text-emerald-500" title="Unit ID">{bytes[0]}</span>
                                      <span className="text-blue-500" title="Function Code">{bytes[1]}</span>
                                      {bytes.length >= 6 ? (
                                        <>
                                          <span className="text-amber-500" title="Address">{bytes.slice(2, 4).join(' ')}</span>
                                          <span className="text-foreground" title="Data">{bytes.slice(4, -2).join(' ')}</span>
                                        </>
                                      ) : (
                                        <span className="text-foreground" title="Data">{bytes.slice(2, -2).join(' ')}</span>
                                      )}
                                      <span className="text-muted-foreground/40" title="CRC">{bytes.slice(-2).join(' ')}</span>
                                    </>
                                  );
                                }
                                return <span className="text-foreground tracking-widest">{bytes.join(' ')}</span>;
                              })()
                            ) : displayDetails.protocol === 'TCP' ? (
                              <>
                                <span className="text-muted-foreground/40" title="Transaction ID (2 bytes) | Protocol ID (2 bytes) | Length (2 bytes) | Unit ID (1 byte)">[MBAP Header]</span>
                                <span className="text-blue-500" title="Function Code (1 byte)">[{displayDetails.functionCode?.toString(16).padStart(2, '0')}]</span>
                                <span className="text-amber-500" title="Data">
                                  [{displayDetails.address?.toString(16).padStart(4, '0')} 
                                  {displayDetails.quantity !== undefined ? ` ${displayDetails.quantity.toString(16).padStart(4, '0')}` : ''}
                                  {displayDetails.value !== undefined ? ` ${displayDetails.value.toString(16).padStart(4, '0')}` : ''}]
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="text-emerald-500" title="Unit ID (1 byte)">[{displayDetails.unitId?.toString(16).padStart(2, '0')}]</span>
                                <span className="text-blue-500" title="Function Code (1 byte)">[{displayDetails.functionCode?.toString(16).padStart(2, '0')}]</span>
                                <span className="text-amber-500" title="Data">
                                  [{displayDetails.address?.toString(16).padStart(4, '0')} 
                                  {displayDetails.quantity !== undefined ? ` ${displayDetails.quantity.toString(16).padStart(4, '0')}` : ''}
                                  {displayDetails.value !== undefined ? ` ${displayDetails.value.toString(16).padStart(4, '0')}` : ''}]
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
            );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
};

