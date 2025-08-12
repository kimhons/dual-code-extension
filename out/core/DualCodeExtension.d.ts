import * as vscode from 'vscode';
import { ConfigurationManager } from './ConfigurationManager';
import { ContextManager } from './ContextManager';
import { AICoordinationEngine } from '../ai/AICoordinationEngine';
import { UIManager } from '../ui/UIManager';
import { AutomationEngine } from './AutomationEngine';
import { EventEmitter } from '../utils/EventEmitter';
/**
 * Main extension class that orchestrates all components
 */
export declare class DualCodeExtension implements vscode.Disposable {
    private readonly context;
    private readonly configManager;
    private readonly logger;
    private readonly eventEmitter;
    private readonly disposables;
    private contextManager?;
    private aiCoordination?;
    private commandManager?;
    private uiManager?;
    private automationEngine?;
    private isInitialized;
    private isDisposed;
    constructor(context: vscode.ExtensionContext, configManager: ConfigurationManager);
    /**
     * Initialize the extension and all its components
     */
    initialize(): Promise<void>;
    /**
     * Initialize the context manager
     */
    private initializeContextManager;
    /**
     * Initialize the AI coordination engine
     */
    private initializeAICoordination;
    /**
     * Initialize the automation engine
     */
    private initializeAutomationEngine;
    /**
     * Initialize the UI manager
     */
    private initializeUIManager;
    /**
     * Initialize the command manager
     */
    private initializeCommandManager;
    /**
     * Set up event listeners between components
     */
    private setupEventListeners;
    /**
     * Register workspace event listeners
     */
    private registerWorkspaceListeners;
    /**
     * Handle configuration changes
     */
    private handleConfigurationChange;
    /**
     * Get the context manager instance
     */
    getContextManager(): ContextManager | undefined;
    /**
     * Get the AI coordination engine instance
     */
    getAICoordination(): AICoordinationEngine | undefined;
    /**
     * Get the UI manager instance
     */
    getUIManager(): UIManager | undefined;
    /**
     * Get the automation engine instance
     */
    getAutomationEngine(): AutomationEngine | undefined;
    /**
     * Get the event emitter instance
     */
    getEventEmitter(): EventEmitter;
    /**
     * Check if the extension is initialized
     */
    isExtensionInitialized(): boolean;
    /**
     * Dispose of all resources
     */
    dispose(): void;
}
//# sourceMappingURL=DualCodeExtension.d.ts.map