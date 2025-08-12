import * as vscode from 'vscode';
import { AIClientManager } from '../ai/AIClientManager';
import { AICoordinationEngine } from '../ai/AICoordinationEngine';
import { ContextManager } from '../core/ContextManager';
import { AutomationEngine } from '../core/AutomationEngine';
import { EnhancedGPT5Tools } from '../tools/EnhancedGPT5Tools';
/**
 * Command execution result
 */
export interface CommandResult {
    success: boolean;
    message?: string;
    data?: any;
    error?: string;
}
/**
 * Command manager for VS Code commands
 */
export declare class CommandManager {
    private readonly context;
    private readonly aiClientManager;
    private readonly coordinationEngine;
    private readonly contextManager;
    private readonly automationEngine;
    private readonly gpt5Tools;
    private readonly logger;
    private readonly eventEmitter;
    private readonly commands;
    constructor(context: vscode.ExtensionContext, aiClientManager: AIClientManager, coordinationEngine: AICoordinationEngine, contextManager: ContextManager, automationEngine: AutomationEngine, gpt5Tools: EnhancedGPT5Tools);
    /**
     * Register all commands
     */
    registerCommands(): void;
    /**
     * Register a single command
     */
    private registerCommand;
    /**
     * Handle activate command
     */
    private handleActivate;
    /**
     * Handle deactivate command
     */
    private handleDeactivate;
    /**
     * Handle show dashboard command
     */
    private handleShowDashboard;
    /**
     * Handle open chat command
     */
    private handleOpenChat;
    /**
     * Handle switch AI mode command
     */
    private handleSwitchAIMode;
    /**
     * Handle set AI mode command
     */
    private handleSetAIMode;
    /**
     * Handle load context command
     */
    private handleLoadContext;
    /**
     * Handle refresh context command
     */
    private handleRefreshContext;
    /**
     * Handle show context status command
     */
    private handleShowContextStatus;
    /**
     * Handle clear context command
     */
    private handleClearContext;
    /**
     * Handle analyze file command
     */
    private handleAnalyzeFile;
    /**
     * Handle analyze selection command
     */
    private handleAnalyzeSelection;
    /**
     * Handle analyze project command
     */
    private handleAnalyzeProject;
    /**
     * Handle review code command
     */
    private handleReviewCode;
    /**
     * Handle run tool command
     */
    private handleRunTool;
    /**
     * Handle start automation command
     */
    private handleStartAutomation;
    /**
     * Handle stop automation command
     */
    private handleStopAutomation;
    /**
     * Handle run tests command
     */
    private handleRunTests;
    /**
     * Handle build project command
     */
    private handleBuildProject;
    /**
     * Handle deploy project command
     */
    private handleDeployProject;
    /**
     * Handle open settings command
     */
    private handleOpenSettings;
    /**
     * Handle show help command
     */
    private handleShowHelp;
    /**
     * Handle export report command
     */
    private handleExportReport;
    /**
     * Handle reset extension command
     */
    private handleResetExtension;
    /**
     * Generate comprehensive report
     */
    private generateReport;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=CommandManager.d.ts.map