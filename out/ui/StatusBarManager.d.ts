import * as vscode from 'vscode';
/**
 * AI collaboration modes
 */
export declare enum AIMode {
    AUTO = "auto",
    CONSENSUS = "consensus",
    PARALLEL = "parallel",
    SEQUENTIAL = "sequential",
    GPT5_ONLY = "gpt5-only",
    CLAUDE_ONLY = "claude-only"
}
/**
 * Status bar item types
 */
export declare enum StatusBarItemType {
    AI_MODE = "ai-mode",
    CONTEXT_STATUS = "context-status",
    AUTOMATION_STATUS = "automation-status",
    TOOL_STATUS = "tool-status"
}
/**
 * Status bar manager for VS Code extension
 */
export declare class StatusBarManager implements vscode.Disposable {
    private readonly logger;
    private readonly eventEmitter;
    private statusBarItems;
    private currentAIMode;
    private contextLoaded;
    private automationRunning;
    private activeTools;
    constructor();
    /**
     * Initialize all status bar items
     */
    private initializeStatusBarItems;
    /**
     * Setup event listeners
     */
    private setupEventListeners;
    /**
     * Set AI collaboration mode
     */
    setAIMode(mode: AIMode): void;
    /**
     * Get current AI mode
     */
    getAIMode(): AIMode;
    /**
     * Set context loaded status
     */
    setContextLoaded(loaded: boolean): void;
    /**
     * Set automation running status
     */
    setAutomationRunning(running: boolean): void;
    /**
     * Increment active tools count
     */
    incrementActiveTools(): void;
    /**
     * Decrement active tools count
     */
    decrementActiveTools(): void;
    /**
     * Update AI mode status bar item
     */
    private updateAIModeItem;
    /**
     * Update context status bar item
     */
    private updateContextItem;
    /**
     * Update automation status bar item
     */
    private updateAutomationItem;
    /**
     * Update tool status bar item
     */
    private updateToolItem;
    /**
     * Update all status bar items
     */
    private updateAllStatusItems;
    /**
     * Show all status bar items
     */
    private showAllStatusItems;
    /**
     * Hide all status bar items
     */
    private hideAllStatusItems;
    /**
     * Get AI mode configuration
     */
    private getAIModeConfig;
    /**
     * Show AI mode selection quick pick
     */
    showAIModeSelector(): Promise<AIMode | undefined>;
    /**
     * Show context status details
     */
    showContextStatus(): Promise<void>;
    /**
     * Show automation status details
     */
    showAutomationStatus(): Promise<void>;
    /**
     * Show active tools details
     */
    showActiveTools(): Promise<void>;
    /**
     * Set status message temporarily
     */
    setTemporaryStatus(message: string, duration?: number): void;
    /**
     * Show progress in status bar
     */
    showProgress(title: string, task: (progress: vscode.Progress<{
        message?: string;
        increment?: number;
    }>) => Promise<void>): Promise<void>;
    /**
     * Dispose of all status bar items
     */
    dispose(): void;
}
//# sourceMappingURL=StatusBarManager.d.ts.map