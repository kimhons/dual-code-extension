"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigurationManager = void 0;
const vscode = __importStar(require("vscode"));
const Logger_1 = require("../utils/Logger");
const EventEmitter_1 = require("../utils/EventEmitter");
/**
 * Manages extension configuration and settings
 */
class ConfigurationManager {
    constructor() {
        this.logger = Logger_1.Logger.getInstance();
        this.eventEmitter = new EventEmitter_1.EventEmitter();
        this.disposables = [];
        this.isFirstActivation = true;
        this.logger.info('ConfigurationManager instance created');
    }
    /**
     * Initialize the configuration manager
     */
    async initialize() {
        this.logger.info('Initializing Configuration Manager...');
        try {
            // Load initial configuration
            await this.loadConfiguration();
            // Set up configuration change listener
            this.setupConfigurationListener();
            // Check if this is first activation
            this.checkFirstActivation();
            this.logger.info('Configuration Manager initialized');
        }
        catch (error) {
            this.logger.error('Failed to initialize Configuration Manager', error);
            throw error;
        }
    }
    /**
     * Load configuration from VS Code settings
     */
    async loadConfiguration() {
        const config = vscode.workspace.getConfiguration('dualCode');
        this.configuration = {
            // API Keys
            openaiApiKey: config.get('openaiApiKey', ''),
            anthropicApiKey: config.get('anthropicApiKey', ''),
            // Context Management
            enableContextManagement: config.get('enableContextManagement', true),
            maxContextSize: config.get('maxContextSize', 200000),
            // AI Collaboration
            defaultAIMode: config.get('defaultAIMode', 'auto'),
            aiCollaboration: {
                enableAutoRouting: config.get('aiCollaboration.enableAutoRouting', true),
                collaborationMode: config.get('aiCollaboration.collaborationMode', 'intelligent'),
                confidenceThreshold: config.get('aiCollaboration.confidenceThreshold', 0.8),
                enableCrossValidation: config.get('aiCollaboration.enableCrossValidation', true),
            },
            // Context Management Settings
            contextManagement: {
                chunkingStrategy: config.get('contextManagement.chunkingStrategy', 'hierarchical'),
                relevanceThreshold: config.get('contextManagement.relevanceThreshold', 0.7),
                persistentContext: config.get('contextManagement.persistentContext', true),
                autoOptimization: config.get('contextManagement.autoOptimization', true),
            },
            // Automation Settings
            automation: {
                enableAutoTesting: config.get('automation.enableAutoTesting', true),
                enableAutoDeployment: config.get('automation.enableAutoDeployment', false),
                enablePerformanceMonitoring: config.get('automation.enablePerformanceMonitoring', true),
                enableSecurityScanning: config.get('automation.enableSecurityScanning', true),
                requireApproval: config.get('automation.requireApproval', ['deployment', 'security-fixes']),
            },
            // UI Settings
            ui: {
                theme: config.get('ui.theme', 'auto'),
                showNotifications: config.get('ui.showNotifications', true),
                enableAnimations: config.get('ui.enableAnimations', true),
            },
            // Performance Settings
            performance: {
                enableCaching: config.get('performance.enableCaching', true),
                maxCacheSize: config.get('performance.maxCacheSize', 100),
                enableParallelProcessing: config.get('performance.enableParallelProcessing', true),
            },
            // Security Settings
            security: {
                enableDataEncryption: config.get('security.enableDataEncryption', true),
                dataRetentionDays: config.get('security.dataRetentionDays', 30),
                enableAuditLogging: config.get('security.enableAuditLogging', false),
            },
            // Debug Settings
            debug: {
                enableVerboseLogging: config.get('debug.enableVerboseLogging', false),
                logLevel: config.get('debug.logLevel', 'info'),
            },
        };
        this.logger.debug('Configuration loaded', {
            hasOpenAIKey: !!this.configuration.openaiApiKey,
            hasAnthropicKey: !!this.configuration.anthropicApiKey,
            defaultAIMode: this.configuration.defaultAIMode
        });
    }
    /**
     * Set up configuration change listener
     */
    setupConfigurationListener() {
        const configListener = vscode.workspace.onDidChangeConfiguration(async (event) => {
            if (event.affectsConfiguration('dualCode')) {
                this.logger.info('Configuration changed, reloading...');
                const oldConfig = { ...this.configuration };
                await this.loadConfiguration();
                // Emit configuration change event
                this.eventEmitter.emit('config:changed', {
                    oldConfig,
                    newConfig: this.configuration,
                    changedKeys: this.getChangedKeys(oldConfig, this.configuration)
                });
            }
        });
        this.disposables.push(configListener);
    }
    /**
     * Check if this is the first activation
     */
    checkFirstActivation() {
        const globalState = vscode.workspace.getConfiguration('dualCode');
        this.isFirstActivation = !globalState.get('hasBeenActivated', false);
    }
    /**
     * Mark first activation as complete
     */
    setFirstActivationComplete() {
        this.isFirstActivation = false;
        const config = vscode.workspace.getConfiguration('dualCode');
        config.update('hasBeenActivated', true, vscode.ConfigurationTarget.Global);
    }
    /**
     * Get changed configuration keys
     */
    getChangedKeys(oldConfig, newConfig, prefix = '') {
        const changedKeys = [];
        for (const key in newConfig) {
            const fullKey = prefix ? `${prefix}.${key}` : key;
            if (typeof newConfig[key] === 'object' && newConfig[key] !== null) {
                changedKeys.push(...this.getChangedKeys(oldConfig[key] || {}, newConfig[key], fullKey));
            }
            else if (oldConfig[key] !== newConfig[key]) {
                changedKeys.push(fullKey);
            }
        }
        return changedKeys;
    }
    /**
     * Get the current configuration
     */
    getConfiguration() {
        if (!this.configuration) {
            throw new Error('Configuration not loaded');
        }
        return { ...this.configuration };
    }
    /**
     * Get a specific configuration value
     */
    get(key, defaultValue) {
        if (!this.configuration) {
            throw new Error('Configuration not loaded');
        }
        const keys = key.split('.');
        let value = this.configuration;
        for (const k of keys) {
            value = value?.[k];
        }
        return value !== undefined ? value : defaultValue;
    }
    /**
     * Update a configuration value
     */
    async update(key, value, target = vscode.ConfigurationTarget.Workspace) {
        const config = vscode.workspace.getConfiguration('dualCode');
        await config.update(key, value, target);
    }
    /**
     * Check if API keys are configured
     */
    hasAPIKeys() {
        return !!(this.configuration?.openaiApiKey && this.configuration?.anthropicApiKey);
    }
    /**
     * Check if OpenAI API key is configured
     */
    hasOpenAIKey() {
        return !!this.configuration?.openaiApiKey;
    }
    /**
     * Check if Anthropic API key is configured
     */
    hasAnthropicKey() {
        return !!this.configuration?.anthropicApiKey;
    }
    /**
     * Get OpenAI API key
     */
    getOpenAIKey() {
        if (!this.configuration?.openaiApiKey) {
            throw new Error('OpenAI API key not configured');
        }
        return this.configuration.openaiApiKey;
    }
    /**
     * Get Anthropic API key
     */
    getAnthropicKey() {
        if (!this.configuration?.anthropicApiKey) {
            throw new Error('Anthropic API key not configured');
        }
        return this.configuration.anthropicApiKey;
    }
    /**
     * Check if this is the first activation
     */
    isFirstActivation() {
        return this.isFirstActivation;
    }
    /**
     * Validate configuration
     */
    validateConfiguration() {
        const errors = [];
        if (!this.configuration) {
            errors.push('Configuration not loaded');
            return { isValid: false, errors };
        }
        // Check API keys
        if (!this.configuration.openaiApiKey) {
            errors.push('OpenAI API key is required');
        }
        if (!this.configuration.anthropicApiKey) {
            errors.push('Anthropic API key is required');
        }
        // Validate numeric values
        if (this.configuration.maxContextSize <= 0) {
            errors.push('Max context size must be greater than 0');
        }
        if (this.configuration.aiCollaboration.confidenceThreshold < 0 ||
            this.configuration.aiCollaboration.confidenceThreshold > 1) {
            errors.push('Confidence threshold must be between 0 and 1');
        }
        if (this.configuration.contextManagement.relevanceThreshold < 0 ||
            this.configuration.contextManagement.relevanceThreshold > 1) {
            errors.push('Relevance threshold must be between 0 and 1');
        }
        return { isValid: errors.length === 0, errors };
    }
    /**
     * Get event emitter for configuration changes
     */
    getEventEmitter() {
        return this.eventEmitter;
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing Configuration Manager...');
        this.disposables.forEach(disposable => {
            try {
                disposable.dispose();
            }
            catch (error) {
                this.logger.error('Error disposing configuration listener', error);
            }
        });
        this.disposables.length = 0;
        this.logger.info('Configuration Manager disposed');
    }
}
exports.ConfigurationManager = ConfigurationManager;
//# sourceMappingURL=ConfigurationManager.js.map