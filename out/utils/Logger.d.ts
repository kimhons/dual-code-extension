/**
 * Log levels for the logger
 */
export declare enum LogLevel {
    ERROR = 0,
    WARN = 1,
    INFO = 2,
    DEBUG = 3
}
/**
 * Logger utility for the Dual Code extension
 */
export declare class Logger {
    private static instance;
    private outputChannel;
    private logLevel;
    private constructor();
    /**
     * Get the singleton logger instance
     */
    static getInstance(): Logger;
    /**
     * Set the log level
     */
    setLogLevel(level: LogLevel): void;
    /**
     * Set log level from string
     */
    setLogLevelFromString(level: string): void;
    /**
     * Log an error message
     */
    error(message: string, error?: any): void;
    /**
     * Log a warning message
     */
    warn(message: string, data?: any): void;
    /**
     * Log an info message
     */
    info(message: string, data?: any): void;
    /**
     * Log a debug message
     */
    debug(message: string, data?: any): void;
    /**
     * Show the output channel
     */
    show(): void;
    /**
     * Clear the output channel
     */
    clear(): void;
    /**
     * Dispose of the logger
     */
    dispose(): void;
}
//# sourceMappingURL=Logger.d.ts.map