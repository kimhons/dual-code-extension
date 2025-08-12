import * as vscode from 'vscode';
/**
 * Claude Code command information
 */
interface ClaudeCodeCommand {
    id: string;
    title: string;
    category: string;
    available: boolean;
}
/**
 * Claude Code integration result
 */
interface ClaudeCodeResult {
    success: boolean;
    content?: string;
    error?: string;
    metadata?: any;
}
/**
 * Integrates with the existing Claude Code VS Code extension
 */
export declare class ClaudeCodeIntegration implements vscode.Disposable {
    private readonly logger;
    private isClaudeCodeAvailable;
    private claudeCodeCommands;
    private claudeCodeExtension?;
    constructor();
    /**
     * Initialize Claude Code integration
     */
    initialize(): Promise<void>;
    /**
     * Detect if Claude Code extension is installed and active
     */
    private detectClaudeCodeExtension;
    /**
     * Discover available Claude Code commands
     */
    private discoverClaudeCodeCommands;
    /**
     * Format command ID into a readable title
     */
    private formatCommandTitle;
    /**
     * Categorize command based on its ID
     */
    private categorizeCommand;
    /**
     * Execute a Claude Code command
     */
    executeClaudeCommand(commandId: string, ...args: any[]): Promise<ClaudeCodeResult>;
    /**
     * Analyze code using Claude Code
     */
    analyzeWithClaude(code: string, filePath?: string): Promise<ClaudeCodeResult>;
    /**
     * Chat with Claude Code
     */
    chatWithClaude(message: string, context?: string): Promise<ClaudeCodeResult>;
    /**
     * Generate code using Claude Code
     */
    generateWithClaude(prompt: string, context?: string): Promise<ClaudeCodeResult>;
    /**
     * Refactor code using Claude Code
     */
    refactorWithClaude(code: string, instructions: string): Promise<ClaudeCodeResult>;
    /**
     * Security scan using Claude Code
     */
    securityScanWithClaude(code: string, filePath?: string): Promise<ClaudeCodeResult>;
    /**
     * Get available Claude Code commands by category
     */
    getCommandsByCategory(category: string): ClaudeCodeCommand[];
    /**
     * Get all available Claude Code commands
     */
    getAllCommands(): ClaudeCodeCommand[];
    /**
     * Check if Claude Code is available
     */
    isAvailable(): boolean;
    /**
     * Get Claude Code extension information
     */
    getExtensionInfo(): {
        id: string;
        version: string;
        isActive: boolean;
    } | null;
    /**
     * Check if a specific command is available
     */
    hasCommand(commandId: string): boolean;
    /**
     * Get command suggestions based on task type
     */
    getCommandSuggestions(taskType: 'analysis' | 'chat' | 'generation' | 'refactoring' | 'security'): ClaudeCodeCommand[];
    /**
     * Test Claude Code integration
     */
    testIntegration(): Promise<{
        success: boolean;
        error?: string;
        commandCount: number;
    }>;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
export {};
//# sourceMappingURL=ClaudeCodeIntegration.d.ts.map