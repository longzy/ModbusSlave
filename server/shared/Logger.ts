import { EventEmitter } from 'events';

export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG'
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  source: string;
  message: string;
  details?: any;
}

class Logger extends EventEmitter {
  private static instance: Logger;
  private logs: LogEntry[] = [];
  private readonly MAX_LOGS = 1000;

  private constructor() {
    super();
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  public log(level: LogLevel, source: string, message: string, details?: any) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      source,
      message,
      details
    };

    // Console output for container logs
    const color = this.getColor(level);
    console.log(`[${entry.timestamp}] ${color}${level}\x1b[0m [${source}] ${message}`, details ? JSON.stringify(details) : '');

    this.logs.push(entry);
    if (this.logs.length > this.MAX_LOGS) {
      this.logs.shift();
    }

    this.emit('new-log', entry);
  }

  public info(source: string, message: string, details?: any) {
    this.log(LogLevel.INFO, source, message, details);
  }

  public warn(source: string, message: string, details?: any) {
    this.log(LogLevel.WARN, source, message, details);
  }

  public error(source: string, message: string, details?: any) {
    this.log(LogLevel.ERROR, source, message, details);
  }

  public debug(source: string, message: string, details?: any) {
    this.log(LogLevel.DEBUG, source, message, details);
  }

  public getLogs(): LogEntry[] {
    return this.logs;
  }

  private getColor(level: LogLevel): string {
    switch (level) {
      case LogLevel.INFO: return '\x1b[32m'; // Green
      case LogLevel.WARN: return '\x1b[33m'; // Yellow
      case LogLevel.ERROR: return '\x1b[31m'; // Red
      case LogLevel.DEBUG: return '\x1b[34m'; // Blue
      default: return '\x1b[0m';
    }
  }
}

export const logger = Logger.getInstance();

// Force Git to recognize this file
