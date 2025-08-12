import * as vscode from 'vscode';
import { AIClientManager } from '../ai/AIClientManager';
import { GPT5CodexService } from '../ai/GPT5CodexService';
import { ContextManager } from '../core/ContextManager';
/**
 * Tool execution request
 */
export interface ToolRequest {
    input: string;
    context?: string;
    options?: Record<string, any>;
    files?: string[];
    language?: string;
}
/**
 * Tool execution result
 */
export interface ToolResult {
    success: boolean;
    output: string;
    data?: any;
    suggestions?: string[];
    confidence: number;
    metadata: {
        toolName: string;
        executionTime: number;
        tokensUsed: number;
        model: string;
    };
    error?: string;
}
/**
 * Tool category
 */
export declare enum ToolCategory {
    ARCHITECTURAL = "architectural",
    PERFORMANCE = "performance",
    INNOVATION = "innovation",
    DEBUGGING = "debugging",
    AUTOMATION = "automation",
    STRATEGIC = "strategic"
}
/**
 * Base tool interface
 */
export interface GPT5Tool {
    name: string;
    description: string;
    category: ToolCategory;
    execute(request: ToolRequest): Promise<ToolResult>;
}
/**
 * Enhanced GPT-5 Tools Manager with 24 specialized tools
 */
export declare class EnhancedGPT5Tools implements vscode.Disposable {
    private readonly aiClientManager;
    private readonly gpt5CodexService;
    private readonly contextManager;
    private readonly logger;
    private tools;
    constructor(aiClientManager: AIClientManager, gpt5CodexService: GPT5CodexService, contextManager: ContextManager);
    /**
     * Initialize all 24 GPT-5 tools
     */
    private initializeTools;
    /**
     * Register a tool
     */
    private registerTool;
    /**
     * Get all available tools
     */
    getTools(): GPT5Tool[];
    /**
     * Get tools by category
     */
    getToolsByCategory(category: ToolCategory): GPT5Tool[];
    /**
     * Get tool by name
     */
    getTool(name: string): GPT5Tool | undefined;
    /**
     * Execute a tool
     */
    executeTool(toolName: string, request: ToolRequest): Promise<ToolResult>;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=EnhancedGPT5Tools.d.ts.map