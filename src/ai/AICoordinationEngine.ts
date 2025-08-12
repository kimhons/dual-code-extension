import * as vscode from 'vscode';
import { AIClientManager, AIModel, AIResponse } from './AIClientManager';
import { ClaudeCodeIntegration, ClaudeCodeResult } from './ClaudeCodeIntegration';
import { GPT5CodexService, CodeGenerationResult, CodeAnalysisResult } from './GPT5CodexService';
import { ConfigurationManager } from '../core/ConfigurationManager';
import { ContextManager } from '../core/ContextManager';
import { Logger } from '../utils/Logger';
import { ErrorHandler } from '../utils/ErrorHandler';
import { EventEmitter } from '../utils/EventEmitter';

/**
 * AI collaboration modes
 */
export enum CollaborationMode {
  AUTO = 'auto',
  GPT5_ONLY = 'gpt5',
  CLAUDE_ONLY = 'claude',
  CODEX_ONLY = 'codex',
  SEQUENTIAL = 'sequential',
  PARALLEL = 'parallel',
  CONSENSUS = 'consensus'
}

/**
 * Task types for AI routing
 */
export enum TaskType {
  ARCHITECTURE = 'architecture',
  CODE_GENERATION = 'code_generation',
  CODE_ANALYSIS = 'code_analysis',
  REFACTORING = 'refactoring',
  TESTING = 'testing',
  SECURITY = 'security',
  PERFORMANCE = 'performance',
  DOCUMENTATION = 'documentation',
  DEBUGGING = 'debugging',
  GENERAL = 'general'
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
 * AI routing strategy
 */
interface RoutingStrategy {
  primary: 'gpt5' | 'claude' | 'codex';
  secondary?: 'gpt5' | 'claude' | 'codex';
  confidence: number;
  reasoning: string;
}

/**
 * Coordinates collaboration between GPT-5, Claude Code, and GPT-5 Codex
 */
export class AICoordinationEngine implements vscode.Disposable {
  private readonly logger = Logger.getInstance();
  private gpt5CodexService?: GPT5CodexService;
  private isInitialized = false;

  constructor(
    private readonly configManager: ConfigurationManager,
    private readonly contextManager: ContextManager,
    private readonly eventEmitter: EventEmitter,
    private readonly aiClientManager: AIClientManager,
    private readonly claudeCodeIntegration: ClaudeCodeIntegration
  ) {
    this.logger.info('AICoordinationEngine instance created');
  }

  /**
   * Initialize the AI coordination engine
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      this.logger.warn('AI Coordination Engine already initialized');
      return;
    }

    try {
      this.logger.info('Initializing AI Coordination Engine...');

      // Initialize GPT-5 Codex service
      this.gpt5CodexService = new GPT5CodexService(this.aiClientManager);

      // Set up event listeners
      this.setupEventListeners();

      this.isInitialized = true;
      this.logger.info('AI Coordination Engine initialized successfully');

    } catch (error) {
      this.logger.error('Failed to initialize AI Coordination Engine', error);
      throw error;
    }
  }

  /**
   * Execute a collaborative AI task
   */
  async collaborate(request: CollaborationRequest): Promise<CollaborationResult> {
    this.logger.info('Starting AI collaboration', { 
      task: request.task,
      taskType: request.taskType,
      mode: request.mode 
    });

    const startTime = Date.now();
    
    try {
      this.eventEmitter.emit('ai:operation:started', {
        task: request.task,
        taskType: request.taskType,
        mode: request.mode
      });

      let result: CollaborationResult;

      switch (request.mode) {
        case CollaborationMode.AUTO:
          result = await this.autoCollaborate(request);
          break;
        case CollaborationMode.GPT5_ONLY:
          result = await this.gpt5Only(request);
          break;
        case CollaborationMode.CLAUDE_ONLY:
          result = await this.claudeOnly(request);
          break;
        case CollaborationMode.CODEX_ONLY:
          result = await this.codexOnly(request);
          break;
        case CollaborationMode.SEQUENTIAL:
          result = await this.sequentialCollaboration(request);
          break;
        case CollaborationMode.PARALLEL:
          result = await this.parallelCollaboration(request);
          break;
        case CollaborationMode.CONSENSUS:
          result = await this.consensusCollaboration(request);
          break;
        default:
          throw new Error(`Unsupported collaboration mode: ${request.mode}`);
      }

      result.metadata.duration = Date.now() - startTime;

      this.eventEmitter.emit('ai:operation:completed', {
        task: request.task,
        result,
        duration: result.metadata.duration
      });

      return result;

    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('AI collaboration failed', error);

      this.eventEmitter.emit('ai:operation:failed', {
        task: request.task,
        error: error instanceof Error ? error.message : String(error),
        duration
      });

      return {
        success: false,
        results: {},
        metadata: {
          mode: request.mode,
          taskType: request.taskType,
          duration,
          tokensUsed: 0,
          modelsUsed: []
        },
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  /**
   * Auto collaboration - intelligently route to optimal AI
   */
  private async autoCollaborate(request: CollaborationRequest): Promise<CollaborationResult> {
    const strategy = this.determineRoutingStrategy(request);
    
    this.logger.debug('Auto routing strategy determined', strategy);

    // Execute with primary AI
    const primaryResult = await this.executeWithAI(strategy.primary, request);
    
    const result: CollaborationResult = {
      success: true,
      results: {},
      metadata: {
        mode: CollaborationMode.AUTO,
        taskType: request.taskType,
        duration: 0,
        tokensUsed: 0,
        modelsUsed: [strategy.primary]
      }
    };

    result.results[strategy.primary] = primaryResult;

    // If confidence is low or secondary AI is suggested, use secondary validation
    if (strategy.secondary && (strategy.confidence < 0.8 || request.priority === 'high')) {
      try {
        const secondaryResult = await this.executeWithAI(strategy.secondary, request);
        result.results[strategy.secondary] = secondaryResult;
        result.metadata.modelsUsed.push(strategy.secondary);

        // Generate consensus if we have multiple results
        result.consensus = await this.generateConsensus(result.results, request);
      } catch (error) {
        this.logger.warn('Secondary AI execution failed', error);
        // Continue with primary result only
      }
    }

    return result;
  }

  /**
   * GPT-5 only collaboration
   */
  private async gpt5Only(request: CollaborationRequest): Promise<CollaborationResult> {
    const result = await this.executeWithAI('gpt5', request);
    
    return {
      success: true,
      results: { gpt5: result },
      metadata: {
        mode: CollaborationMode.GPT5_ONLY,
        taskType: request.taskType,
        duration: 0,
        tokensUsed: this.extractTokenUsage(result),
        modelsUsed: ['gpt5']
      }
    };
  }

  /**
   * Claude only collaboration
   */
  private async claudeOnly(request: CollaborationRequest): Promise<CollaborationResult> {
    const result = await this.executeWithAI('claude', request);
    
    return {
      success: true,
      results: { claude: result },
      metadata: {
        mode: CollaborationMode.CLAUDE_ONLY,
        taskType: request.taskType,
        duration: 0,
        tokensUsed: this.extractTokenUsage(result),
        modelsUsed: ['claude']
      }
    };
  }

  /**
   * Codex only collaboration
   */
  private async codexOnly(request: CollaborationRequest): Promise<CollaborationResult> {
    const result = await this.executeWithAI('codex', request);
    
    return {
      success: true,
      results: { codex: result },
      metadata: {
        mode: CollaborationMode.CODEX_ONLY,
        taskType: request.taskType,
        duration: 0,
        tokensUsed: this.extractTokenUsage(result),
        modelsUsed: ['codex']
      }
    };
  }

  /**
   * Sequential collaboration - AIs work one after another
   */
  private async sequentialCollaboration(request: CollaborationRequest): Promise<CollaborationResult> {
    const strategy = this.determineRoutingStrategy(request);
    const results: any = {};
    const modelsUsed: string[] = [];

    // Execute with primary AI
    const primaryResult = await this.executeWithAI(strategy.primary, request);
    results[strategy.primary] = primaryResult;
    modelsUsed.push(strategy.primary);

    // Use primary result as context for secondary AI
    if (strategy.secondary) {
      const enhancedRequest = {
        ...request,
        context: `Previous AI analysis:\n${this.extractContent(primaryResult)}\n\nOriginal context:\n${request.context || ''}`
      };

      const secondaryResult = await this.executeWithAI(strategy.secondary, request);
      results[strategy.secondary] = secondaryResult;
      modelsUsed.push(strategy.secondary);
    }

    // Generate consensus
    const consensus = await this.generateConsensus(results, request);

    return {
      success: true,
      results,
      consensus,
      metadata: {
        mode: CollaborationMode.SEQUENTIAL,
        taskType: request.taskType,
        duration: 0,
        tokensUsed: Object.values(results).reduce((sum, result) => sum + this.extractTokenUsage(result), 0),
        modelsUsed
      }
    };
  }

  /**
   * Parallel collaboration - AIs work simultaneously
   */
  private async parallelCollaboration(request: CollaborationRequest): Promise<CollaborationResult> {
    const promises: Promise<any>[] = [];
    const aiTypes: string[] = [];

    // Determine which AIs to use based on task type
    const aisToUse = this.getAIsForParallelExecution(request.taskType);

    for (const aiType of aisToUse) {
      promises.push(this.executeWithAI(aiType as any, request));
      aiTypes.push(aiType);
    }

    try {
      const results = await Promise.allSettled(promises);
      const successfulResults: any = {};
      const modelsUsed: string[] = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          successfulResults[aiTypes[index]] = result.value;
          modelsUsed.push(aiTypes[index]);
        } else {
          this.logger.warn(`AI ${aiTypes[index]} failed in parallel execution`, result.reason);
        }
      });

      // Generate consensus from successful results
      const consensus = await this.generateConsensus(successfulResults, request);

      return {
        success: Object.keys(successfulResults).length > 0,
        results: successfulResults,
        consensus,
        metadata: {
          mode: CollaborationMode.PARALLEL,
          taskType: request.taskType,
          duration: 0,
          tokensUsed: Object.values(successfulResults).reduce((sum, result) => sum + this.extractTokenUsage(result), 0),
          modelsUsed
        }
      };

    } catch (error) {
      throw ErrorHandler.createAIOperationError(
        'Parallel collaboration failed',
        'PARALLEL_COLLABORATION_FAILED',
        { request, error }
      );
    }
  }

  /**
   * Consensus collaboration - All AIs contribute to final consensus
   */
  private async consensusCollaboration(request: CollaborationRequest): Promise<CollaborationResult> {
    // First run parallel collaboration
    const parallelResult = await this.parallelCollaboration({
      ...request,
      mode: CollaborationMode.PARALLEL
    });

    // Then generate enhanced consensus
    const enhancedConsensus = await this.generateEnhancedConsensus(parallelResult.results, request);

    return {
      ...parallelResult,
      mode: CollaborationMode.CONSENSUS,
      consensus: enhancedConsensus
    };
  }

  /**
   * Execute task with specific AI
   */
  private async executeWithAI(
    aiType: 'gpt5' | 'claude' | 'codex',
    request: CollaborationRequest
  ): Promise<any> {
    switch (aiType) {
      case 'gpt5':
        return this.executeWithGPT5(request);
      case 'claude':
        return this.executeWithClaude(request);
      case 'codex':
        return this.executeWithCodex(request);
      default:
        throw new Error(`Unknown AI type: ${aiType}`);
    }
  }

  /**
   * Execute task with GPT-5
   */
  private async executeWithGPT5(request: CollaborationRequest): Promise<AIResponse> {
    const messages = [
      { role: 'system', content: this.buildSystemPrompt(request, 'gpt5') },
      { role: 'user', content: this.buildUserPrompt(request) }
    ];

    return this.aiClientManager.requestOptimal(messages, this.mapTaskTypeToOptimal(request.taskType));
  }

  /**
   * Execute task with Claude
   */
  private async executeWithClaude(request: CollaborationRequest): Promise<ClaudeCodeResult | AIResponse> {
    // Try Claude Code integration first
    if (this.claudeCodeIntegration.isAvailable()) {
      switch (request.taskType) {
        case TaskType.CODE_ANALYSIS:
          if (request.code) {
            return this.claudeCodeIntegration.analyzeWithClaude(request.code);
          }
          break;
        case TaskType.SECURITY:
          if (request.code) {
            return this.claudeCodeIntegration.securityScanWithClaude(request.code);
          }
          break;
        case TaskType.CODE_GENERATION:
          return this.claudeCodeIntegration.generateWithClaude(request.task, request.context);
        case TaskType.REFACTORING:
          if (request.code) {
            return this.claudeCodeIntegration.refactorWithClaude(request.code, request.task);
          }
          break;
      }
    }

    // Fallback to direct Claude API
    const messages = [
      { role: 'system', content: this.buildSystemPrompt(request, 'claude') },
      { role: 'user', content: this.buildUserPrompt(request) }
    ];

    return this.aiClientManager.requestOptimal(messages, this.mapTaskTypeToOptimal(request.taskType));
  }

  /**
   * Execute task with GPT-5 Codex
   */
  private async executeWithCodex(request: CollaborationRequest): Promise<CodeGenerationResult | CodeAnalysisResult> {
    if (!this.gpt5CodexService) {
      throw new Error('GPT-5 Codex service not initialized');
    }

    switch (request.taskType) {
      case TaskType.CODE_GENERATION:
        return this.gpt5CodexService.generateCode({
          prompt: request.task,
          language: request.language,
          context: request.context,
          includeTests: true,
          includeDocumentation: true
        });

      case TaskType.CODE_ANALYSIS:
        if (!request.code) {
          throw new Error('Code is required for code analysis');
        }
        return this.gpt5CodexService.analyzeCode({
          code: request.code,
          language: request.language,
          analysisType: 'comprehensive',
          context: request.context
        });

      case TaskType.REFACTORING:
        if (!request.code) {
          throw new Error('Code is required for refactoring');
        }
        return this.gpt5CodexService.refactorCode(request.code, request.task, request.language);

      case TaskType.TESTING:
        if (!request.code) {
          throw new Error('Code is required for test generation');
        }
        return this.gpt5CodexService.generateTests(request.code, request.language);

      default:
        // For other task types, use general code generation
        return this.gpt5CodexService.generateCode({
          prompt: request.task,
          language: request.language,
          context: request.context
        });
    }
  }

  /**
   * Determine optimal routing strategy for a request
   */
  private determineRoutingStrategy(request: CollaborationRequest): RoutingStrategy {
    switch (request.taskType) {
      case TaskType.ARCHITECTURE:
      case TaskType.PERFORMANCE:
        return {
          primary: 'gpt5',
          secondary: 'claude',
          confidence: 0.9,
          reasoning: 'GPT-5 excels at architectural thinking and performance optimization'
        };

      case TaskType.SECURITY:
      case TaskType.CODE_ANALYSIS:
        return {
          primary: 'claude',
          secondary: 'gpt5',
          confidence: 0.9,
          reasoning: 'Claude excels at security analysis and code quality assessment'
        };

      case TaskType.CODE_GENERATION:
      case TaskType.REFACTORING:
      case TaskType.TESTING:
        return {
          primary: 'codex',
          secondary: 'claude',
          confidence: 0.85,
          reasoning: 'GPT-5 Codex is specialized for code generation and refactoring'
        };

      case TaskType.DOCUMENTATION:
        return {
          primary: 'claude',
          secondary: 'gpt5',
          confidence: 0.8,
          reasoning: 'Claude excels at clear, comprehensive documentation'
        };

      default:
        return {
          primary: 'gpt5',
          secondary: 'claude',
          confidence: 0.7,
          reasoning: 'GPT-5 as primary for general tasks with Claude validation'
        };
    }
  }

  /**
   * Get AIs to use for parallel execution based on task type
   */
  private getAIsForParallelExecution(taskType: TaskType): string[] {
    switch (taskType) {
      case TaskType.CODE_GENERATION:
        return ['gpt5', 'codex'];
      case TaskType.CODE_ANALYSIS:
        return ['claude', 'codex'];
      case TaskType.SECURITY:
        return ['claude', 'gpt5'];
      case TaskType.ARCHITECTURE:
        return ['gpt5', 'claude'];
      default:
        return ['gpt5', 'claude'];
    }
  }

  /**
   * Generate consensus from multiple AI results
   */
  private async generateConsensus(results: any, request: CollaborationRequest): Promise<{
    content: string;
    confidence: number;
    reasoning: string;
  }> {
    const resultContents = Object.entries(results).map(([ai, result]) => ({
      ai,
      content: this.extractContent(result),
      confidence: this.extractConfidence(result)
    }));

    // Simple consensus: weighted average based on confidence
    const totalWeight = resultContents.reduce((sum, r) => sum + r.confidence, 0);
    const averageConfidence = totalWeight / resultContents.length;

    // For now, use the highest confidence result as consensus
    // In a more sophisticated implementation, we could use another AI to synthesize
    const bestResult = resultContents.reduce((best, current) => 
      current.confidence > best.confidence ? current : best
    );

    return {
      content: bestResult.content,
      confidence: averageConfidence,
      reasoning: `Consensus based on ${resultContents.length} AI responses, highest confidence: ${bestResult.ai}`
    };
  }

  /**
   * Generate enhanced consensus using AI synthesis
   */
  private async generateEnhancedConsensus(results: any, request: CollaborationRequest): Promise<{
    content: string;
    confidence: number;
    reasoning: string;
  }> {
    const resultSummary = Object.entries(results).map(([ai, result]) => 
      `${ai.toUpperCase()}: ${this.extractContent(result)}`
    ).join('\n\n');

    const consensusPrompt = `Analyze and synthesize the following AI responses into a single, optimal solution:

${resultSummary}

Task: ${request.task}
Context: ${request.context || 'None'}

Provide a synthesized response that combines the best aspects of each AI's contribution.`;

    try {
      const consensusResponse = await this.aiClientManager.requestGPT([
        { role: 'system', content: 'You are an AI synthesis expert. Combine multiple AI responses into optimal solutions.' },
        { role: 'user', content: consensusPrompt }
      ], { temperature: 0.3 });

      return {
        content: consensusResponse.content,
        confidence: consensusResponse.metadata?.confidence || 0.8,
        reasoning: 'AI-synthesized consensus from multiple responses'
      };

    } catch (error) {
      this.logger.warn('Enhanced consensus generation failed, falling back to simple consensus', error);
      return this.generateConsensus(results, request);
    }
  }

  /**
   * Build system prompt for specific AI and task
   */
  private buildSystemPrompt(request: CollaborationRequest, aiType: 'gpt5' | 'claude' | 'codex'): string {
    const basePrompt = `You are ${aiType.toUpperCase()}, working as part of a three-AI collaboration system.`;
    
    switch (aiType) {
      case 'gpt5':
        return `${basePrompt} You excel at strategic thinking, architecture design, and performance optimization. Focus on high-level solutions and innovative approaches.`;
      case 'claude':
        return `${basePrompt} You excel at code quality, security analysis, and best practices. Focus on correctness, safety, and maintainability.`;
      case 'codex':
        return `${basePrompt} You excel at code generation, refactoring, and implementation. Focus on producing clean, efficient, working code.`;
      default:
        return basePrompt;
    }
  }

  /**
   * Build user prompt from request
   */
  private buildUserPrompt(request: CollaborationRequest): string {
    let prompt = `Task: ${request.task}`;
    
    if (request.context) {
      prompt += `\nContext: ${request.context}`;
    }
    
    if (request.code) {
      prompt += `\nCode: ${request.code}`;
    }
    
    if (request.language) {
      prompt += `\nLanguage: ${request.language}`;
    }
    
    return prompt;
  }

  /**
   * Map task type to optimal AI routing
   */
  private mapTaskTypeToOptimal(taskType: TaskType): 'architecture' | 'quality' | 'security' | 'performance' | 'general' {
    switch (taskType) {
      case TaskType.ARCHITECTURE:
        return 'architecture';
      case TaskType.SECURITY:
        return 'security';
      case TaskType.PERFORMANCE:
        return 'performance';
      case TaskType.CODE_ANALYSIS:
      case TaskType.TESTING:
        return 'quality';
      default:
        return 'general';
    }
  }

  /**
   * Extract content from AI result
   */
  private extractContent(result: any): string {
    if (typeof result === 'string') return result;
    if (result?.content) return result.content;
    if (result?.code) return result.code;
    if (result?.summary) return result.summary;
    return JSON.stringify(result);
  }

  /**
   * Extract confidence from AI result
   */
  private extractConfidence(result: any): number {
    if (result?.confidence) return result.confidence;
    if (result?.metadata?.confidence) return result.metadata.confidence;
    return 0.7; // Default confidence
  }

  /**
   * Extract token usage from AI result
   */
  private extractTokenUsage(result: any): number {
    if (result?.usage?.totalTokens) return result.usage.totalTokens;
    if (result?.metadata?.tokensUsed) return result.metadata.tokensUsed;
    return 0;
  }

  /**
   * Set up event listeners
   */
  private setupEventListeners(): void {
    // Listen for context changes
    this.eventEmitter.on('context:changed', (data) => {
      this.logger.debug('Context changed, updating AI coordination');
    });
  }

  /**
   * Update context (called when context changes)
   */
  async updateContext(data: any): Promise<void> {
    this.logger.debug('Updating AI coordination context', data);
    // Context updates are handled automatically through the context manager
  }

  /**
   * Update configuration (called when config changes)
   */
  async updateConfiguration(data: any): Promise<void> {
    this.logger.info('Updating AI coordination configuration');
    // Configuration updates are handled automatically through the config manager
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    this.logger.info('Disposing AI Coordination Engine...');
    
    this.gpt5CodexService?.dispose();
    this.isInitialized = false;
    
    this.logger.info('AI Coordination Engine disposed');
  }
}

