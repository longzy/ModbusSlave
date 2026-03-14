import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { SlaveData, ErrorConfig, GlobalConfig, AssetTemplate } from '../types/modbus';

export interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  source: string;
  message: string;
  details?: any;
}

export interface ModbusStats {
  connectedClients: number;
  reqsPerSecond: number;
  avgLatency: number;
  errorRate: number;
  totalRequests: number;
}

export interface ScriptLogEntry {
  slaveId: number;
  message: string;
  timestamp: string;
}

export function useModbusSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [slaves, setSlaves] = useState<SlaveData[]>([]);
  const [templates, setTemplates] = useState<AssetTemplate[]>([]);
  const [config, setConfig] = useState<GlobalConfig | null>(null);
  const [errorConfig, setErrorConfig] = useState<ErrorConfig>({ enabled: false, errorCode: 1 });
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [scriptLogs, setScriptLogs] = useState<ScriptLogEntry[]>([]);
  const [stats, setStats] = useState<ModbusStats>({
    connectedClients: 0,
    reqsPerSecond: 0,
    avgLatency: 0,
    errorRate: 0,
    totalRequests: 0
  });

  const clearScriptLogs = () => setScriptLogs([]);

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

    newSocket.on('script-log', (log: ScriptLogEntry) => {
      setScriptLogs(prev => [...prev.slice(-99), log]);
    });

    newSocket.on('modbus-stats', (newStats: ModbusStats) => {
      setStats(newStats);
    });

    newSocket.on('templates-update', (updatedTemplates: AssetTemplate[]) => {
      setTemplates(updatedTemplates);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  return { socket, slaves, templates, config, errorConfig, logs, scriptLogs, stats, clearScriptLogs };
}
