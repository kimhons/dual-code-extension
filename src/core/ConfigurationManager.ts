import * as vscode from 'vscode';
import { Logger } from '../utils/Logger';
import { EventEmitter } from '../utils/EventEmitter';

/**
 * Configuration interface for Dual Code extension
 */
export interface DualCodeConfiguration {
  // API Keys
  openaiApiKey: string;
  anthropicApiKey: string;
  
  // Context Management
  enableContextManagement: boolean;
  maxContextSize: number;
  
  // AI Collaboration
  defaultAIMode: 'auto' | 'gpt5' | 'claude' | 'codex' | 'collaboration';
  aiCollaboration: {
    enableAutoRouting: boolean;
    collaborationMode: 'sequential' | 'parallel' | 'intelligent';
    confidenceThreshold: number;
    enableCrossValidation: boolean;
  };
  
  // Context Management Settings
  contextManagement: {
    chunkingStrategy: 'hierarchical' | 'semantic' | 'hybrid';
    relevanceThreshold: number;
    persistentContext: boolean;
    autoOptimization: boolean;
  };
  
  // Automation Settings
  automation: {
    enableAutoTesting: boolean;
    enableAutoDeployment: boolean;
    enablePerformanceMonitoring: boolean;
    enableSecurityScanning: boolean;
    requireApproval: string[];
  };
  
  // UI Settings
  ui: {
    theme: 'auto' | 'light' | 'dark';
    showNotifications: boolean;
    enableAnimations: boolean;
  };
  
  // Performance Settings
  performance: {
    enableCaching: boolean;
    maxCacheSize: number;
    enableParallelProcessing: boolean;
  };
  
  // Security Settings
  security: {
    enableDataEncryption: boolean;
    dataRetentionDays: number;
    enableAuditLogging: boolean;
  };
  
  // Debug Settings
  debug: {
    enableVerboseLogging: boolean;
    logLevel: 'error' | 'warn' | 'info' | 'debug';
  };
}

/**
 * Manages extension configuration and settings
 */
export class ConfigurationManager implements vscode.Disposable {
  private readonly logger = Logger.getInstance();
  private readonly eventEmitter = new EventEmitter();
  private readonly disposables: vscode.Disposable[] = [];
  
  private configuration?: DualCodeConfiguration;
  private isFirstActivation = true;

  constructor() {
    this.logger.info('ConfigurationManager instance created');
  }

  /**
   * Initialize the configuration manager
   */
  async initialize(): Promise<void> {
    this.logger.info('Initializing Configuration Manager...');
    
    try {
      // Load initial configuration
      await this.loadConfiguration();
      
      // Set up configuration change listener
      this.setupConfigurationListener();
      
      // Check if this is first activation
      this.checkFirstActivation();
      
      this.logger.info('Configuration Manager initialized');
    } catch (error) {
      this.logger.error('Failed to initialize Configuration Manager', error);
      throw error;
    }
  }

  /**
   * Load configuration from VS Code settings
   */
  private async loadConfiguration(): Promise<void> {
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
  private setupConfigurationListener(): void {
    const configListener = vscode.workspace.onDidChangeConfiguration(async (event) => {
      if (event.affectsConfiguration('dualCode')) {
        this.logger.info('Configuration changed, reloading...');
        
        const oldConfig = { ...this.configuration };
        await this.loadConfiguration();
        
        // Emit configuration change event
        this.eventEmitter.emit('config:changed', {
          oldConfig,
          newConfig: this.configuration,
          changedKeys: this.getChangedKeys(oldConfig, this.configuration!)
        });
      }
    });
    
    this.disposables.push(configListener);
  }

  /**
   * Check if this is the first activation
   */
  private checkFirstActivation(): void {
    const globalState = vscode.workspace.getConfiguration('dualCode');
    this.isFirstActivation = !globalState.get('hasBeenActivated', false);
  }

  /**
   * Mark first activation as complete
   */
  setFirstActivationComplete(): void {
    this.isFirstActivation = false;
    const config = vscode.workspace.getConfiguration('dualCode');
    config.update('hasBeenActivated', true, vscode.ConfigurationTarget.Global);
  }

  /**
   * Get changed configuration keys
   */
  private getChangedKeys(oldConfig: any, newConfig: any, prefix = ''): string[] {
    const changedKeys: string[] = [];
    
    for (const key in newConfig) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      
      if (typeof newConfig[key] === 'object' && newConfig[key] !== null) {
        changedKeys.push(...this.getChangedKeys(oldConfig[key] || {}, newConfig[key], fullKey));
      } else if (oldConfig[key] !== newConfig[key]) {
        changedKeys.push(fullKey);
      }
    }
    
    return changedKeys;
  }

  /**
   * Get the current configuration
   */
  getConfiguration(): DualCodeConfiguration {
    if (!this.configuration) {
      throw new Error('Configuration not loaded');
    }
    return { ...this.configuration };
  }

  /**
   * Get a specific configuration value
   */
  get<T>(key: string, defaultValue?: T): T {
    if (!this.configuration) {
      throw new Error('Configuration not loaded');
    }
    
    const keys = key.split('.');
    let value: any = this.configuration;
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value !== undefined ? value : defaultValue;
  }

  /**
   * Update a configuration value
   */
  async update(key: string, value: any, target: vscode.ConfigurationTarget = vscode.ConfigurationTarget.Workspace): Promise<void> {
    const config = vscode.workspace.getConfiguration('dualCode');
    await config.update(key, value, target);
  }

  /**
   * Check if API keys are configured
   */
  hasAPIKeys(): boolean {
    return !!(this.configuration?.openaiApiKey && this.configuration?.anthropicApiKey);
  }

  /**
   * Check if OpenAI API key is configured
   */
  hasOpenAIKey(): boolean {
    return !!this.configuration?.openaiApiKey;
  }

  /**
   * Check if Anthropic API key is configured
   */
  hasAnthropicKey(): boolean {
    return !!this.configuration?.anthropicApiKey;
  }

  /**
   * Get OpenAI API key
   */
  getOpenAIKey(): string {
    if (!this.configuration?.openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }
    return this.configuration.openaiApiKey;
  }

  /**
   * Get Anthropic API key
   */
  getAnthropicKey(): string {
    if (!this.configuration?.anthropicApiKey) {
      throw new Error('Anthropic API key not configured');
    }
    return this.configuration.anthropicApiKey;
  }

  /**
   * Check if this is the first activation
   */
  isFirstActivation(): boolean {
    return this.isFirstActivation;
  }

  /**
   * Validate configuration
   */
  validateConfiguration(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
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
  getEventEmitter(): EventEmitter {
    return this.eventEmitter;
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    this.logger.info('Disposing Configuration Manager...');
    
    this.disposables.forEach(disposable => {
      try {
        disposable.dispose();
      } catch (error) {
        this.logger.error('Error disposing configuration listener', error);
      }
    });
    
    this.disposables.length = 0;
    this.logger.info('Configuration Manager disposed');
  }
}

