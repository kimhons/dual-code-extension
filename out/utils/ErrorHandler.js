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
exports.ErrorHandler = exports.DualCodeError = exports.ErrorType = void 0;
const vscode = __importStar(require("vscode"));
const Logger_1 = require("./Logger");
/**
 * Error types for better error handling
 */
var ErrorType;
(function (ErrorType) {
    ErrorType["CONFIGURATION"] = "configuration";
    ErrorType["API"] = "api";
    ErrorType["CONTEXT"] = "context";
    ErrorType["AI_OPERATION"] = "ai_operation";
    ErrorType["AUTOMATION"] = "automation";
    ErrorType["UI"] = "ui";
    ErrorType["UNKNOWN"] = "unknown";
})(ErrorType || (exports.ErrorType = ErrorType = {}));
/**
 * Custom error class for Dual Code extension
 */
class DualCodeError extends Error {
    constructor(message, type, code, details) {
        super(message);
        this.type = type;
        this.code = code;
        this.details = details;
        this.name = 'DualCodeError';
    }
}
exports.DualCodeError = DualCodeError;
/**
 * Error handler utility for the Dual Code extension
 */
class ErrorHandler {
    /**
     * Handle an error with appropriate logging and user notification
     */
    static handleError(error, context) {
        const errorInfo = this.analyzeError(error);
        // Log the error
        this.logger.error(`${context ? `${context}: ` : ''}${errorInfo.message}`, {
            type: errorInfo.type,
            code: errorInfo.code,
            details: errorInfo.details,
            stack: error?.stack
        });
        // Show user notification based on error type
        this.showUserNotification(errorInfo, context);
    }
    /**
     * Analyze an error to determine its type and details
     */
    static analyzeError(error) {
        if (error instanceof DualCodeError) {
            return {
                message: error.message,
                type: error.type,
                code: error.code,
                details: error.details
            };
        }
        if (error instanceof Error) {
            // Analyze error message to determine type
            const message = error.message.toLowerCase();
            if (message.includes('api') || message.includes('network') || message.includes('fetch')) {
                return {
                    message: error.message,
                    type: ErrorType.API,
                    details: { originalError: error }
                };
            }
            if (message.includes('config') || message.includes('setting')) {
                return {
                    message: error.message,
                    type: ErrorType.CONFIGURATION,
                    details: { originalError: error }
                };
            }
            if (message.includes('context') || message.includes('file') || message.includes('workspace')) {
                return {
                    message: error.message,
                    type: ErrorType.CONTEXT,
                    details: { originalError: error }
                };
            }
            return {
                message: error.message,
                type: ErrorType.UNKNOWN,
                details: { originalError: error }
            };
        }
        // Handle non-Error objects
        return {
            message: String(error),
            type: ErrorType.UNKNOWN,
            details: { originalError: error }
        };
    }
    /**
     * Show appropriate user notification based on error type
     */
    static showUserNotification(errorInfo, context) {
        const contextPrefix = context ? `${context}: ` : '';
        switch (errorInfo.type) {
            case ErrorType.CONFIGURATION:
                vscode.window.showErrorMessage(`${contextPrefix}Configuration error: ${errorInfo.message}`, 'Open Settings').then(selection => {
                    if (selection === 'Open Settings') {
                        vscode.commands.executeCommand('dualCode.settings');
                    }
                });
                break;
            case ErrorType.API:
                vscode.window.showErrorMessage(`${contextPrefix}API error: ${errorInfo.message}`, 'Check API Keys', 'View Logs').then(selection => {
                    if (selection === 'Check API Keys') {
                        vscode.commands.executeCommand('dualCode.settings');
                    }
                    else if (selection === 'View Logs') {
                        this.logger.show();
                    }
                });
                break;
            case ErrorType.CONTEXT:
                vscode.window.showErrorMessage(`${contextPrefix}Context error: ${errorInfo.message}`, 'Refresh Context', 'View Logs').then(selection => {
                    if (selection === 'Refresh Context') {
                        vscode.commands.executeCommand('dualCode.analyzeProject');
                    }
                    else if (selection === 'View Logs') {
                        this.logger.show();
                    }
                });
                break;
            case ErrorType.AI_OPERATION:
                vscode.window.showErrorMessage(`${contextPrefix}AI operation failed: ${errorInfo.message}`, 'Retry', 'View Logs').then(selection => {
                    if (selection === 'View Logs') {
                        this.logger.show();
                    }
                });
                break;
            case ErrorType.AUTOMATION:
                vscode.window.showErrorMessage(`${contextPrefix}Automation error: ${errorInfo.message}`, 'Disable Automation', 'View Logs').then(selection => {
                    if (selection === 'Disable Automation') {
                        vscode.commands.executeCommand('dualCode.settings');
                    }
                    else if (selection === 'View Logs') {
                        this.logger.show();
                    }
                });
                break;
            case ErrorType.UI:
                vscode.window.showErrorMessage(`${contextPrefix}UI error: ${errorInfo.message}`, 'View Logs').then(selection => {
                    if (selection === 'View Logs') {
                        this.logger.show();
                    }
                });
                break;
            default:
                vscode.window.showErrorMessage(`${contextPrefix}${errorInfo.message}`, 'View Logs').then(selection => {
                    if (selection === 'View Logs') {
                        this.logger.show();
                    }
                });
                break;
        }
    }
    /**
     * Create a configuration error
     */
    static createConfigurationError(message, code, details) {
        return new DualCodeError(message, ErrorType.CONFIGURATION, code, details);
    }
    /**
     * Create an API error
     */
    static createAPIError(message, code, details) {
        return new DualCodeError(message, ErrorType.API, code, details);
    }
    /**
     * Create a context error
     */
    static createContextError(message, code, details) {
        return new DualCodeError(message, ErrorType.CONTEXT, code, details);
    }
    /**
     * Create an AI operation error
     */
    static createAIOperationError(message, code, details) {
        return new DualCodeError(message, ErrorType.AI_OPERATION, code, details);
    }
    /**
     * Create an automation error
     */
    static createAutomationError(message, code, details) {
        return new DualCodeError(message, ErrorType.AUTOMATION, code, details);
    }
    /**
     * Create a UI error
     */
    static createUIError(message, code, details) {
        return new DualCodeError(message, ErrorType.UI, code, details);
    }
    /**
     * Wrap an async function with error handling
     */
    static async withErrorHandling(fn, context) {
        try {
            return await fn();
        }
        catch (error) {
            this.handleError(error, context);
            return undefined;
        }
    }
    /**
     * Wrap a sync function with error handling
     */
    static withSyncErrorHandling(fn, context) {
        try {
            return fn();
        }
        catch (error) {
            this.handleError(error, context);
            return undefined;
        }
    }
}
exports.ErrorHandler = ErrorHandler;
ErrorHandler.logger = Logger_1.Logger.getInstance();
//# sourceMappingURL=ErrorHandler.js.map