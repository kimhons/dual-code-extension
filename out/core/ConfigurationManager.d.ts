import * as vscode from 'vscode';
import { EventEmitter } from '../utils/EventEmitter';
/**
 * Configuration interface for Dual Code extension
 */
export interface DualCodeConfiguration {
    openaiApiKey: string;
    anthropicApiKey: string;
    enableContextManagement: boolean;
    maxContextSize: number;
    defaultAIMode: 'auto' | 'gpt5' | 'claude' | 'codex' | 'collaboration';
    aiCollaboration: {
        enableAutoRouting: boolean;
        collaborationMode: 'sequential' | 'parallel' | 'intelligent';
        confidenceThreshold: number;
        enableCrossValidation: boolean;
    };
    contextManagement: {
        chunkingStrategy: 'hierarchical' | 'semantic' | 'hybrid';
        relevanceThreshold: number;
        persistentContext: boolean;
        autoOptimization: boolean;
    };
    automation: {
        enableAutoTesting: boolean;
        enableAutoDeployment: boolean;
        enablePerformanceMonitoring: boolean;
        enableSecurityScanning: boolean;
        requireApproval: string[];
    };
    ui: {
        theme: 'auto' | 'light' | 'dark';
        showNotifications: boolean;
        enableAnimations: boolean;
    };
    performance: {
        enableCaching: boolean;
        maxCacheSize: number;
        enableParallelProcessing: boolean;
    };
    security: {
        enableDataEncryption: boolean;
        dataRetentionDays: number;
        enableAuditLogging: boolean;
    };
    debug: {
        enableVerboseLogging: boolean;
        logLevel: 'error' | 'warn' | 'info' | 'debug';
    };
}
/**
 * Manages extension configuration and settings
 */
export declare class ConfigurationManager implements vscode.Disposable {
    private readonly logger;
    private readonly eventEmitter;
    private readonly disposables;
    private configuration?;
    private isFirstActivation;
    constructor();
    /**
     * Initialize the configuration manager
     */
    initialize(): Promise<void>;
    /**
     * Load configuration from VS Code settings
     */
    private loadConfiguration;
    /**
     * Set up configuration change listener
     */
    private setupConfigurationListener;
    /**
     * Check if this is the first activation
     */
    private checkFirstActivation;
    /**
     * Mark first activation as complete
     */
    setFirstActivationComplete(): void;
    /**
     * Get changed configuration keys
     */
    private getChangedKeys;
    /**
     * Get the current configuration
     */
    getConfiguration(): DualCodeConfiguration;
    /**
     * Get a specific configuration value
     */
    get<T>(key: string, defaultValue?: T): T;
    /**
     * Update a configuration value
     */
    update(key: string, value: any, target?: vscode.ConfigurationTarget): Promise<void>;
    /**
     * Check if API keys are configured
     */
    hasAPIKeys(): boolean;
    /**
     * Check if OpenAI API key is configured
     */
    hasOpenAIKey(): boolean;
    /**
     * Check if Anthropic API key is configured
     */
    hasAnthropicKey(): boolean;
    /**
     * Get OpenAI API key
     */
    getOpenAIKey(): string;
    /**
     * Get Anthropic API key
     */
    getAnthropicKey(): string;
    /**
     * Check if this is the first activation
     */
    isFirstActivation(): boolean;
    /**
     * Validate configuration
     */
    validateConfiguration(): {
        isValid: boolean;
        errors: string[];
    };
    /**
     * Get event emitter for configuration changes
     */
    getEventEmitter(): EventEmitter;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=ConfigurationManager.d.ts.map