import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Terminal, Trash2, Download } from 'lucide-react';
import { LogEntry } from '../../hooks/useModbusSocket';

interface LogsViewProps {
  logs: LogEntry[];
}

export const LogsView = ({ logs }: LogsViewProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'INFO': return 'text-emerald-400';
      case 'WARN': return 'text-amber-400';
      case 'ERROR': return 'text-red-400';
      case 'DEBUG': return 'text-blue-400';
      default: return 'text-zinc-400';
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
          <p className="text-zinc-500 mt-1">实时监控 Modbus 通讯与仿真引擎状态。</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={downloadLogs}
            className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm transition-colors"
          >
            <Download size={16} />
            导出日志
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 bg-black border border-zinc-800 rounded-2xl overflow-hidden flex flex-col font-mono text-xs">
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-bottom border-zinc-800">
          <div className="flex items-center gap-2 text-zinc-500">
            <Terminal size={14} />
            <span>GATEWAY TERMINAL</span>
          </div>
          <div className="text-[10px] text-zinc-600">
            {logs.length} 条记录
          </div>
        </div>
        
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-thin scrollbar-thumb-zinc-800"
        >
          {logs.length === 0 ? (
            <div className="h-full flex items-center justify-center text-zinc-700 italic">
              等待日志输入...
            </div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="group flex gap-3 hover:bg-zinc-900/50 py-0.5 px-1 rounded transition-colors">
                <span className="text-zinc-600 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                <span className={`font-bold shrink-0 w-12 ${getLevelColor(log.level)}`}>
                  {log.level}
                </span>
                <span className="text-zinc-500 shrink-0 w-24 truncate">
                  [{log.source}]
                </span>
                <span className="text-zinc-300 break-all">
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};
