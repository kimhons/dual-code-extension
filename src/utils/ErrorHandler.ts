import * as vscode from 'vscode';
import { Logger } from './Logger';

/**
 * Error types for better error handling
 */
export enum ErrorType {
  CONFIGURATION = 'configuration',
  API = 'api',
  CONTEXT = 'context',
  AI_OPERATION = 'ai_operation',
  AUTOMATION = 'automation',
  UI = 'ui',
  UNKNOWN = 'unknown'
}

/**
 * Custom error class for Dual Code extension
 */
export class DualCodeError extends Error {
  constructor(
    message: string,
    public readonly type: ErrorType,
    public readonly code?: string,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'DualCodeError';
  }
}

/**
 * Error handler utility for the Dual Code extension
 */
export class ErrorHandler {
  private static readonly logger = Logger.getInstance();

  /**
   * Handle an error with appropriate logging and user notification
   */
  static handleError(error: any, context?: string): void {
    const errorInfo = this.analyzeError(error);
    
    // Log the error
    this.logger.error(
      `${context ? `${context}: ` : ''}${errorInfo.message}`,
      {
        type: errorInfo.type,
        code: errorInfo.code,
        details: errorInfo.details,
        stack: error?.stack
      }
    );

    // Show user notification based on error type
    this.showUserNotification(errorInfo, context);
  }

  /**
   * Analyze an error to determine its type and details
   */
  private static analyzeError(error: any): {
    message: string;
    type: ErrorType;
    code?: string;
    details?: any;
  } {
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
  private static showUserNotification(
    errorInfo: { message: string; type: ErrorType; code?: string },
    context?: string
  ): void {
    const contextPrefix = context ? `${context}: ` : '';
    
    switch (errorInfo.type) {
      case ErrorType.CONFIGURATION:
        vscode.window.showErrorMessage(
          `${contextPrefix}Configuration error: ${errorInfo.message}`,
          'Open Settings'
        ).then(selection => {
          if (selection === 'Open Settings') {
            vscode.commands.executeCommand('dualCode.settings');
          }
        });
        break;

      case ErrorType.API:
        vscode.window.showErrorMessage(
          `${contextPrefix}API error: ${errorInfo.message}`,
          'Check API Keys',
          'View Logs'
        ).then(selection => {
          if (selection === 'Check API Keys') {
            vscode.commands.executeCommand('dualCode.settings');
          } else if (selection === 'View Logs') {
            this.logger.show();
          }
        });
        break;

      case ErrorType.CONTEXT:
        vscode.window.showErrorMessage(
          `${contextPrefix}Context error: ${errorInfo.message}`,
          'Refresh Context',
          'View Logs'
        ).then(selection => {
          if (selection === 'Refresh Context') {
            vscode.commands.executeCommand('dualCode.analyzeProject');
          } else if (selection === 'View Logs') {
            this.logger.show();
          }
        });
        break;

      case ErrorType.AI_OPERATION:
        vscode.window.showErrorMessage(
          `${contextPrefix}AI operation failed: ${errorInfo.message}`,
          'Retry',
          'View Logs'
        ).then(selection => {
          if (selection === 'View Logs') {
            this.logger.show();
          }
        });
        break;

      case ErrorType.AUTOMATION:
        vscode.window.showErrorMessage(
          `${contextPrefix}Automation error: ${errorInfo.message}`,
          'Disable Automation',
          'View Logs'
        ).then(selection => {
          if (selection === 'Disable Automation') {
            vscode.commands.executeCommand('dualCode.settings');
          } else if (selection === 'View Logs') {
            this.logger.show();
          }
        });
        break;

      case ErrorType.UI:
        vscode.window.showErrorMessage(
          `${contextPrefix}UI error: ${errorInfo.message}`,
          'View Logs'
        ).then(selection => {
          if (selection === 'View Logs') {
            this.logger.show();
          }
        });
        break;

      default:
        vscode.window.showErrorMessage(
          `${contextPrefix}${errorInfo.message}`,
          'View Logs'
        ).then(selection => {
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
  static createConfigurationError(message: string, code?: string, details?: any): DualCodeError {
    return new DualCodeError(message, ErrorType.CONFIGURATION, code, details);
  }

  /**
   * Create an API error
   */
  static createAPIError(message: string, code?: string, details?: any): DualCodeError {
    return new DualCodeError(message, ErrorType.API, code, details);
  }

  /**
   * Create a context error
   */
  static createContextError(message: string, code?: string, details?: any): DualCodeError {
    return new DualCodeError(message, ErrorType.CONTEXT, code, details);
  }

  /**
   * Create an AI operation error
   */
  static createAIOperationError(message: string, code?: string, details?: any): DualCodeError {
    return new DualCodeError(message, ErrorType.AI_OPERATION, code, details);
  }

  /**
   * Create an automation error
   */
  static createAutomationError(message: string, code?: string, details?: any): DualCodeError {
    return new DualCodeError(message, ErrorType.AUTOMATION, code, details);
  }

  /**
   * Create a UI error
   */
  static createUIError(message: string, code?: string, details?: any): DualCodeError {
    return new DualCodeError(message, ErrorType.UI, code, details);
  }

  /**
   * Wrap an async function with error handling
   */
  static async withErrorHandling<T>(
    fn: () => Promise<T>,
    context?: string
  ): Promise<T | undefined> {
    try {
      return await fn();
    } catch (error) {
      this.handleError(error, context);
      return undefined;
    }
  }

  /**
   * Wrap a sync function with error handling
   */
  static withSyncErrorHandling<T>(
    fn: () => T,
    context?: string
  ): T | undefined {
    try {
      return fn();
    } catch (error) {
      this.handleError(error, context);
      return undefined;
    }
  }
}

