import * as vscode from 'vscode';
import { AIClientManager } from '../ai/AIClientManager';
import { ContextManager } from '../core/ContextManager';
import { AutomationEngine } from '../core/AutomationEngine';
import { EnhancedGPT5Tools } from '../tools/EnhancedGPT5Tools';
import { AIMode } from './StatusBarManager';
/**
 * Dashboard data interface
 */
export interface DashboardData {
    project: {
        name: string;
        type: string;
        framework: string;
        language: string;
        filesCount: number;
        linesOfCode: number;
        lastAnalyzed: Date | null;
    };
    context: {
        loaded: boolean;
        chunksCount: number;
        totalTokens: number;
        lastUpdated: Date | null;
    };
    automation: {
        running: boolean;
        lastRun: Date | null;
        successRate: number;
        totalRuns: number;
    };
    tools: {
        available: number;
        recentlyUsed: Array<{
            name: string;
            category: string;
            lastUsed: Date;
            successRate: number;
        }>;
    };
    ai: {
        currentMode: AIMode;
        tokensUsed: number;
        requestsToday: number;
        averageResponseTime: number;
    };
}
/**
 * Tool usage statistics
 */
export interface ToolUsageStats {
    toolId: string;
    name: string;
    category: string;
    usageCount: number;
    successCount: number;
    averageResponseTime: number;
    lastUsed: Date | null;
    tokensUsed: number;
}
/**
 * Dashboard webview provider for VS Code
 */
export declare class DashboardWebviewProvider implements vscode.WebviewViewProvider {
    private readonly extensionUri;
    private readonly aiClientManager;
    private readonly contextManager;
    private readonly automationEngine;
    private readonly gpt5Tools;
    static readonly viewType = "dualCode.dashboardView";
    private readonly logger;
    private readonly eventEmitter;
    private webviewView?;
    private dashboardData;
    private toolStats;
    constructor(extensionUri: vscode.Uri, aiClientManager: AIClientManager, contextManager: ContextManager, automationEngine: AutomationEngine, gpt5Tools: EnhancedGPT5Tools);
    /**
     * Initialize dashboard data
     */
    private initializeDashboardData;
    /**
     * Setup event listeners
     */
    private setupEventListeners;
    /**
     * Resolve webview view
     */
    resolveWebviewView(webviewView: vscode.WebviewView, context: vscode.WebviewViewResolveContext, token: vscode.CancellationToken): void;
    /**
     * Initialize dashboard
     */
    private initializeDashboard;
    /**
     * Handle messages from webview
     */
    private handleWebviewMessage;
    /**
     * Handle analyze project
     */
    private handleAnalyzeProject;
    /**
     * Handle load context
     */
    private handleLoadContext;
    /**
     * Handle start automation
     */
    private handleStartAutomation;
    /**
     * Handle stop automation
     */
    private handleStopAutomation;
    /**
     * Handle run tool
     */
    private handleRunTool;
    /**
     * Handle change AI mode
     */
    private handleChangeAIMode;
    /**
     * Handle view tool details
     */
    private handleViewToolDetails;
    /**
     * Handle export report
     */
    private handleExportReport;
    /**
     * Handle open settings
     */
    private handleOpenSettings;
    /**
     * Load project data
     */
    private loadProjectData;
    /**
     * Load context data
     */
    private loadContextData;
    /**
     * Load automation data
     */
    private loadAutomationData;
    /**
     * Load tool statistics
     */
    private loadToolStats;
    /**
     * Update project data
     */
    private updateProjectData;
    /**
     * Update context data
     */
    private updateContextData;
    /**
     * Update tool statistics
     */
    private updateToolStats;
    /**
     * Update recently used tools
     */
    private updateRecentlyUsedTools;
    /**
     * Refresh dashboard
     */
    private refreshDashboard;
    /**
     * Post message to webview
     */
    private postMessage;
    /**
     * Generate dashboard report
     */
    private generateDashboardReport;
    /**
     * Get HTML for webview
     */
    private getHtmlForWebview;
    /**
     * Generate nonce for CSP
     */
    private getNonce;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=DashboardWebviewProvider.d.ts.map