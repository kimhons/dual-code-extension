import * as vscode from 'vscode';

/**
 * Log levels for the logger
 */
export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3
}

/**
 * Logger utility for the Dual Code extension
 */
export class Logger {
  private static instance: Logger;
  private outputChannel: vscode.OutputChannel;
  private logLevel: LogLevel = LogLevel.INFO;

  private constructor() {
    this.outputChannel = vscode.window.createOutputChannel('Dual Code');
  }

  /**
   * Get the singleton logger instance
   */
  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Set the log level
   */
  setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  /**
   * Set log level from string
   */
  setLogLevelFromString(level: string): void {
    switch (level.toLowerCase()) {
      case 'error':
        this.logLevel = LogLevel.ERROR;
        break;
      case 'warn':
        this.logLevel = LogLevel.WARN;
        break;
      case 'info':
        this.logLevel = LogLevel.INFO;
        break;
      case 'debug':
        this.logLevel = LogLevel.DEBUG;
        break;
      default:
        this.logLevel = LogLevel.INFO;
    }
  }

  /**
   * Log an error message
   */
  error(message: string, error?: any): void {
    if (this.logLevel >= LogLevel.ERROR) {
      const timestamp = new Date().toISOString();
      const logMessage = `[${timestamp}] ERROR: ${message}`;
      
      this.outputChannel.appendLine(logMessage);
      
      if (error) {
        if (error instanceof Error) {
          this.outputChannel.appendLine(`  Error: ${error.message}`);
          if (error.stack) {
            this.outputChannel.appendLine(`  Stack: ${error.stack}`);
          }
        } else {
          this.outputChannel.appendLine(`  Details: ${JSON.stringify(error, null, 2)}`);
        }
      }
      
      console.error(logMessage, error);
    }
  }

  /**
   * Log a warning message
   */
  warn(message: string, data?: any): void {
    if (this.logLevel >= LogLevel.WARN) {
      const timestamp = new Date().toISOString();
      const logMessage = `[${timestamp}] WARN: ${message}`;
      
      this.outputChannel.appendLine(logMessage);
      
      if (data) {
        this.outputChannel.appendLine(`  Data: ${JSON.stringify(data, null, 2)}`);
      }
      
      console.warn(logMessage, data);
    }
  }

  /**
   * Log an info message
   */
  info(message: string, data?: any): void {
    if (this.logLevel >= LogLevel.INFO) {
      const timestamp = new Date().toISOString();
      const logMessage = `[${timestamp}] INFO: ${message}`;
      
      this.outputChannel.appendLine(logMessage);
      
      if (data) {
        this.outputChannel.appendLine(`  Data: ${JSON.stringify(data, null, 2)}`);
      }
      
      console.info(logMessage, data);
    }
  }

  /**
   * Log a debug message
   */
  debug(message: string, data?: any): void {
    if (this.logLevel >= LogLevel.DEBUG) {
      const timestamp = new Date().toISOString();
      const logMessage = `[${timestamp}] DEBUG: ${message}`;
      
      this.outputChannel.appendLine(logMessage);
      
      if (data) {
        this.outputChannel.appendLine(`  Data: ${JSON.stringify(data, null, 2)}`);
      }
      
      console.debug(logMessage, data);
    }
  }

  /**
   * Show the output channel
   */
  show(): void {
    this.outputChannel.show();
  }

  /**
   * Clear the output channel
   */
  clear(): void {
    this.outputChannel.clear();
  }

  /**
   * Dispose of the logger
   */
  dispose(): void {
    this.outputChannel.dispose();
  }
}

