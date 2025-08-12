"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logger = exports.LogLevel = void 0;
const vscode = __importStar(require("vscode"));
/**
 * Log levels for the logger
 */
var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["ERROR"] = 0] = "ERROR";
    LogLevel[LogLevel["WARN"] = 1] = "WARN";
    LogLevel[LogLevel["INFO"] = 2] = "INFO";
    LogLevel[LogLevel["DEBUG"] = 3] = "DEBUG";
})(LogLevel || (exports.LogLevel = LogLevel = {}));
/**
 * Logger utility for the Dual Code extension
 */
class Logger {
    constructor() {
        this.logLevel = LogLevel.INFO;
        this.outputChannel = vscode.window.createOutputChannel('Dual Code');
    }
    /**
     * Get the singleton logger instance
     */
    static getInstance() {
        if (!Logger.instance) {
            Logger.instance = new Logger();
        }
        return Logger.instance;
    }
    /**
     * Set the log level
     */
    setLogLevel(level) {
        this.logLevel = level;
    }
    /**
     * Set log level from string
     */
    setLogLevelFromString(level) {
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
    error(message, error) {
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
                }
                else {
                    this.outputChannel.appendLine(`  Details: ${JSON.stringify(error, null, 2)}`);
                }
            }
            console.error(logMessage, error);
        }
    }
    /**
     * Log a warning message
     */
    warn(message, data) {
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
    info(message, data) {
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
    debug(message, data) {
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
    show() {
        this.outputChannel.show();
    }
    /**
     * Clear the output channel
     */
    clear() {
        this.outputChannel.clear();
    }
    /**
     * Dispose of the logger
     */
    dispose() {
        this.outputChannel.dispose();
    }
}
exports.Logger = Logger;
//# sourceMappingURL=Logger.js.map