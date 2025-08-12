import * as vscode from 'vscode';
import { AIClientManager } from '../ai/AIClientManager';
import { GPT5CodexService } from '../ai/GPT5CodexService';
import { ContextManager } from './ContextManager';
/**
 * Automation task types
 */
export declare enum AutomationTaskType {
    PROJECT_ANALYSIS = "project-analysis",
    DEPENDENCY_INSTALL = "dependency-install",
    BUILD = "build",
    TEST = "test",
    LINT = "lint",
    SECURITY_SCAN = "security-scan",
    PERFORMANCE_TEST = "performance-test",
    DEPLOYMENT = "deployment",
    MONITORING = "monitoring"
}
/**
 * Automation task status
 */
export declare enum AutomationTaskStatus {
    PENDING = "pending",
    RUNNING = "running",
    COMPLETED = "completed",
    FAILED = "failed",
    CANCELLED = "cancelled"
}
/**
 * Automation task configuration
 */
export interface AutomationTask {
    id: string;
    type: AutomationTaskType;
    name: string;
    description: string;
    command?: string;
    script?: string;
    dependencies: string[];
    timeout: number;
    retries: number;
    status: AutomationTaskStatus;
    startTime?: Date;
    endTime?: Date;
    output?: string;
    error?: string;
    metadata?: Record<string, any>;
}
/**
 * Automation workflow configuration
 */
export interface AutomationWorkflow {
    id: string;
    name: string;
    description: string;
    tasks: AutomationTask[];
    triggers: string[];
    schedule?: string;
    enabled: boolean;
}
/**
 * Project analysis result
 */
export interface ProjectAnalysisResult {
    projectType: string;
    framework: string;
    language: string;
    packageManager: string;
    buildTool: string;
    testFramework: string;
    dependencies: string[];
    scripts: Record<string, string>;
    configuration: Record<string, any>;
    recommendations: string[];
}
/**
 * Test execution result
 */
export interface TestExecutionResult {
    success: boolean;
    totalTests: number;
    passedTests: number;
    failedTests: number;
    coverage?: number;
    duration: number;
    output: string;
    failures: Array<{
        test: string;
        error: string;
        stack?: string;
    }>;
}
/**
 * Build result
 */
export interface BuildResult {
    success: boolean;
    duration: number;
    output: string;
    artifacts: string[];
    warnings: string[];
    errors: string[];
}
/**
 * Automation Engine - Handles automatic testing, validation, and project management
 */
export declare class AutomationEngine implements vscode.Disposable {
    private readonly aiClientManager;
    private readonly gpt5CodexService;
    private readonly contextManager;
    private readonly logger;
    private readonly eventEmitter;
    private workflows;
    private runningTasks;
    private projectAnalysisCache;
    constructor(aiClientManager: AIClientManager, gpt5CodexService: GPT5CodexService, contextManager: ContextManager);
    /**
     * Initialize default automation workflows
     */
    private initializeDefaultWorkflows;
    /**
     * Setup event listeners
     */
    private setupEventListeners;
    /**
     * Register a workflow
     */
    registerWorkflow(workflow: AutomationWorkflow): void;
    /**
     * Get all workflows
     */
    getWorkflows(): AutomationWorkflow[];
    /**
     * Get workflow by ID
     */
    getWorkflow(id: string): AutomationWorkflow | undefined;
    /**
     * Trigger workflow execution
     */
    triggerWorkflow(trigger: string, context?: any): Promise<void>;
    /**
     * Execute a workflow
     */
    executeWorkflow(workflowId: string, context?: any): Promise<void>;
    /**
     * Execute tasks in dependency order
     */
    private executeTasks;
    /**
     * Execute a single task
     */
    private executeTask;
    /**
     * Analyze project structure and configuration
     */
    analyzeProject(context?: any): Promise<ProjectAnalysisResult>;
    /**
     * Install project dependencies
     */
    installDependencies(context?: any): Promise<string>;
    /**
     * Build the project
     */
    buildProject(task: AutomationTask, context?: any): Promise<BuildResult>;
    /**
     * Run tests
     */
    runTests(task: AutomationTask, context?: any): Promise<TestExecutionResult>;
    /**
     * Lint code
     */
    lintCode(context?: any): Promise<string>;
    /**
     * Security scan
     */
    securityScan(context?: any): Promise<string>;
    /**
     * Performance test
     */
    performanceTest(context?: any): Promise<string>;
    /**
     * Execute shell command
     */
    private executeCommand;
    /**
     * Execute script
     */
    private executeScript;
    /**
     * Detect package manager
     */
    private detectPackageManager;
    /**
     * Detect framework
     */
    private detectFramework;
    /**
     * Detect language
     */
    private detectLanguage;
    /**
     * Detect test framework
     */
    private detectTestFramework;
    /**
     * Detect build tool
     */
    private detectBuildTool;
    /**
     * Generate AI-powered project recommendations
     */
    private generateProjectRecommendations;
    /**
     * Parse test output
     */
    private parseTestOutput;
    /**
     * Parse Jest test output
     */
    private parseJestOutput;
    /**
     * Parse Mocha test output
     */
    private parseMochaOutput;
    /**
     * Parse pytest output
     */
    private parsePytestOutput;
    /**
     * Parse generic test output
     */
    private parseGenericTestOutput;
    /**
     * Extract warnings from output
     */
    private extractWarnings;
    /**
     * Extract errors from output
     */
    private extractErrors;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=AutomationEngine.d.ts.map