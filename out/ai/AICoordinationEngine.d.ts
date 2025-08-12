import * as vscode from 'vscode';
import { AIClientManager, AIResponse } from './AIClientManager';
import { ClaudeCodeIntegration, ClaudeCodeResult } from './ClaudeCodeIntegration';
import { CodeGenerationResult, CodeAnalysisResult } from './GPT5CodexService';
import { ConfigurationManager } from '../core/ConfigurationManager';
import { ContextManager } from '../core/ContextManager';
import { EventEmitter } from '../utils/EventEmitter';
/**
 * AI collaboration modes
 */
export declare enum CollaborationMode {
    AUTO = "auto",
    GPT5_ONLY = "gpt5",
    CLAUDE_ONLY = "claude",
    CODEX_ONLY = "codex",
    SEQUENTIAL = "sequential",
    PARALLEL = "parallel",
    CONSENSUS = "consensus"
}
/**
 * Task types for AI routing
 */
export declare enum TaskType {
    ARCHITECTURE = "architecture",
    CODE_GENERATION = "code_generation",
    CODE_ANALYSIS = "code_analysis",
    REFACTORING = "refactoring",
    TESTING = "testing",
    SECURITY = "security",
    PERFORMANCE = "performance",
    DOCUMENTATION = "documentation",
    DEBUGGING = "debugging",
    GENERAL = "general"
}
/**
 * AI collaboration request
 */
export interface CollaborationRequest {
    task: string;
    taskType: TaskType;
    mode: CollaborationMode;
    context?: string;
    code?: string;
    language?: string;
    priority?: 'low' | 'medium' | 'high';
    timeout?: number;
}
/**
 * AI collaboration result
 */
export interface CollaborationResult {
    success: boolean;
    results: {
        gpt5?: AIResponse | CodeGenerationResult | CodeAnalysisResult;
        claude?: AIResponse | ClaudeCodeResult;
        codex?: CodeGenerationResult | CodeAnalysisResult;
    };
    consensus?: {
        content: string;
        confidence: number;
        reasoning: string;
    };
    metadata: {
        mode: CollaborationMode;
        taskType: TaskType;
        duration: number;
        tokensUsed: number;
        modelsUsed: string[];
    };
    error?: string;
}
/**
 * Coordinates collaboration between GPT-5, Claude Code, and GPT-5 Codex
 */
export declare class AICoordinationEngine implements vscode.Disposable {
    private readonly configManager;
    private readonly contextManager;
    private readonly eventEmitter;
    private readonly aiClientManager;
    private readonly claudeCodeIntegration;
    private readonly logger;
    private gpt5CodexService?;
    private isInitialized;
    constructor(configManager: ConfigurationManager, contextManager: ContextManager, eventEmitter: EventEmitter, aiClientManager: AIClientManager, claudeCodeIntegration: ClaudeCodeIntegration);
    /**
     * Initialize the AI coordination engine
     */
    initialize(): Promise<void>;
    /**
     * Execute a collaborative AI task
     */
    collaborate(request: CollaborationRequest): Promise<CollaborationResult>;
    /**
     * Auto collaboration - intelligently route to optimal AI
     */
    private autoCollaborate;
    /**
     * GPT-5 only collaboration
     */
    private gpt5Only;
    /**
     * Claude only collaboration
     */
    private claudeOnly;
    /**
     * Codex only collaboration
     */
    private codexOnly;
    /**
     * Sequential collaboration - AIs work one after another
     */
    private sequentialCollaboration;
    /**
     * Parallel collaboration - AIs work simultaneously
     */
    private parallelCollaboration;
    /**
     * Consensus collaboration - All AIs contribute to final consensus
     */
    private consensusCollaboration;
    /**
     * Execute task with specific AI
     */
    private executeWithAI;
    /**
     * Execute task with GPT-5
     */
    private executeWithGPT5;
    /**
     * Execute task with Claude
     */
    private executeWithClaude;
    /**
     * Execute task with GPT-5 Codex
     */
    private executeWithCodex;
    /**
     * Determine optimal routing strategy for a request
     */
    private determineRoutingStrategy;
    /**
     * Get AIs to use for parallel execution based on task type
     */
    private getAIsForParallelExecution;
    /**
     * Generate consensus from multiple AI results
     */
    private generateConsensus;
    /**
     * Generate enhanced consensus using AI synthesis
     */
    private generateEnhancedConsensus;
    /**
     * Build system prompt for specific AI and task
     */
    private buildSystemPrompt;
    /**
     * Build user prompt from request
     */
    private buildUserPrompt;
    /**
     * Map task type to optimal AI routing
     */
    private mapTaskTypeToOptimal;
    /**
     * Extract content from AI result
     */
    private extractContent;
    /**
     * Extract confidence from AI result
     */
    private extractConfidence;
    /**
     * Extract token usage from AI result
     */
    private extractTokenUsage;
    /**
     * Set up event listeners
     */
    private setupEventListeners;
    /**
     * Update context (called when context changes)
     */
    updateContext(data: any): Promise<void>;
    /**
     * Update configuration (called when config changes)
     */
    updateConfiguration(data: any): Promise<void>;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=AICoordinationEngine.d.ts.map