import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { SlaveData, ErrorConfig, GlobalConfig } from '../types/modbus';

export interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  source: string;
  message: string;
  details?: any;
}

export function useModbusSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [slaves, setSlaves] = useState<SlaveData[]>([]);
  const [config, setConfig] = useState<GlobalConfig | null>(null);
  const [errorConfig, setErrorConfig] = useState<ErrorConfig>({ enabled: false, errorCode: 1 });
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('slaves-update', (updatedSlaves: SlaveData[]) => {
      setSlaves(updatedSlaves);
    });

    newSocket.on('config-update', (newConfig: GlobalConfig) => {
      setConfig(newConfig);
      setErrorConfig(newConfig.error);
    });

    newSocket.on('error-config-update', (config: ErrorConfig) => {
      setErrorConfig(config);
    });

    newSocket.on('logs-init', (initialLogs: LogEntry[]) => {
      setLogs(initialLogs);
    });

    newSocket.on('new-log', (log: LogEntry) => {
      setLogs(prev => [...prev.slice(-999), log]);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  return { socket, slaves, config, errorConfig, logs };
}
