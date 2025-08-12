/**
 * Error types for better error handling
 */
export declare enum ErrorType {
    CONFIGURATION = "configuration",
    API = "api",
    CONTEXT = "context",
    AI_OPERATION = "ai_operation",
    AUTOMATION = "automation",
    UI = "ui",
    UNKNOWN = "unknown"
}
/**
 * Custom error class for Dual Code extension
 */
export declare class DualCodeError extends Error {
    readonly type: ErrorType;
    readonly code?: string;
    readonly details?: any;
    constructor(message: string, type: ErrorType, code?: string, details?: any);
}
/**
 * Error handler utility for the Dual Code extension
 */
export declare class ErrorHandler {
    private static readonly logger;
    /**
     * Handle an error with appropriate logging and user notification
     */
    static handleError(error: any, context?: string): void;
    /**
     * Analyze an error to determine its type and details
     */
    private static analyzeError;
    /**
     * Show appropriate user notification based on error type
     */
    private static showUserNotification;
    /**
     * Create a configuration error
     */
    static createConfigurationError(message: string, code?: string, details?: any): DualCodeError;
    /**
     * Create an API error
     */
    static createAPIError(message: string, code?: string, details?: any): DualCodeError;
    /**
     * Create a context error
     */
    static createContextError(message: string, code?: string, details?: any): DualCodeError;
    /**
     * Create an AI operation error
     */
    static createAIOperationError(message: string, code?: string, details?: any): DualCodeError;
    /**
     * Create an automation error
     */
    static createAutomationError(message: string, code?: string, details?: any): DualCodeError;
    /**
     * Create a UI error
     */
    static createUIError(message: string, code?: string, details?: any): DualCodeError;
    /**
     * Wrap an async function with error handling
     */
    static withErrorHandling<T>(fn: () => Promise<T>, context?: string): Promise<T | undefined>;
    /**
     * Wrap a sync function with error handling
     */
    static withSyncErrorHandling<T>(fn: () => T, context?: string): T | undefined;
}
//# sourceMappingURL=ErrorHandler.d.ts.map