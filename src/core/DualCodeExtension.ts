import * as vscode from 'vscode';
import { ConfigurationManager } from './ConfigurationManager';
import { ContextManager } from './ContextManager';
import { AICoordinationEngine } from '../ai/AICoordinationEngine';
import { CommandManager } from './CommandManager';
import { UIManager } from '../ui/UIManager';
import { AutomationEngine } from './AutomationEngine';
import { Logger } from '../utils/Logger';
import { ErrorHandler } from '../utils/ErrorHandler';
import { EventEmitter } from '../utils/EventEmitter';

/**
 * Main extension class that orchestrates all components
 */
export class DualCodeExtension implements vscode.Disposable {
  private readonly logger = Logger.getInstance();
  private readonly eventEmitter = new EventEmitter();
  private readonly disposables: vscode.Disposable[] = [];
  
  private contextManager?: ContextManager;
  private aiCoordination?: AICoordinationEngine;
  private commandManager?: CommandManager;
  private uiManager?: UIManager;
  private automationEngine?: AutomationEngine;
  
  private isInitialized = false;
  private isDisposed = false;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly configManager: ConfigurationManager
  ) {
    this.logger.info('DualCodeExtension instance created');
  }

  /**
   * Initialize the extension and all its components
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      this.logger.warn('Extension already initialized');
      return;
    }

    try {
      this.logger.info('Initializing Dual Code extension components...');

      // Initialize core components in order
      await this.initializeContextManager();
      await this.initializeAICoordination();
      await this.initializeAutomationEngine();
      await this.initializeUIManager();
      await this.initializeCommandManager();

      // Set up event listeners
      this.setupEventListeners();

      // Register workspace listeners
      this.registerWorkspaceListeners();

      this.isInitialized = true;
      this.logger.info('Dual Code extension initialization completed');

      // Emit initialization complete event
      this.eventEmitter.emit('extension:initialized');

    } catch (error) {
      const errorMessage = 'Failed to initialize Dual Code extension';
      this.logger.error(errorMessage, error);
      ErrorHandler.handleError(error, errorMessage);
      throw error;
    }
  }

  /**
   * Initialize the context manager
   */
  private async initializeContextManager(): Promise<void> {
    this.logger.info('Initializing Context Manager...');
    
    this.contextManager = new ContextManager(this.configManager, this.context);
    await this.contextManager.initialize();
    
    this.disposables.push(this.contextManager);
    this.logger.info('Context Manager initialized');
  }

  /**
   * Initialize the AI coordination engine
   */
  private async initializeAICoordination(): Promise<void> {
    this.logger.info('Initializing AI Coordination Engine...');
    
    if (!this.contextManager) {
      throw new Error('Context Manager must be initialized before AI Coordination');
    }

    this.aiCoordination = new AICoordinationEngine(
      this.configManager,
      this.contextManager,
      this.eventEmitter
    );
    await this.aiCoordination.initialize();
    
    this.disposables.push(this.aiCoordination);
    this.logger.info('AI Coordination Engine initialized');
  }

  /**
   * Initialize the automation engine
   */
  private async initializeAutomationEngine(): Promise<void> {
    this.logger.info('Initializing Automation Engine...');
    
    if (!this.contextManager || !this.aiCoordination) {
      throw new Error('Context Manager and AI Coordination must be initialized before Automation Engine');
    }

    this.automationEngine = new AutomationEngine(
      this.configManager,
      this.contextManager,
      this.aiCoordination,
      this.eventEmitter
    );
    await this.automationEngine.initialize();
    
    this.disposables.push(this.automationEngine);
    this.logger.info('Automation Engine initialized');
  }

  /**
   * Initialize the UI manager
   */
  private async initializeUIManager(): Promise<void> {
    this.logger.info('Initializing UI Manager...');
    
    if (!this.contextManager || !this.aiCoordination) {
      throw new Error('Core components must be initialized before UI Manager');
    }

    this.uiManager = new UIManager(
      this.context,
      this.configManager,
      this.contextManager,
      this.aiCoordination,
      this.eventEmitter
    );
    await this.uiManager.initialize();
    
    this.disposables.push(this.uiManager);
    this.logger.info('UI Manager initialized');
  }

  /**
   * Initialize the command manager
   */
  private async initializeCommandManager(): Promise<void> {
    this.logger.info('Initializing Command Manager...');
    
    if (!this.contextManager || !this.aiCoordination || !this.uiManager || !this.automationEngine) {
      throw new Error('All core components must be initialized before Command Manager');
    }

    this.commandManager = new CommandManager(
      this.context,
      this.configManager,
      this.contextManager,
      this.aiCoordination,
      this.uiManager,
      this.automationEngine,
      this.eventEmitter
    );
    await this.commandManager.initialize();
    
    this.disposables.push(this.commandManager);
    this.logger.info('Command Manager initialized');
  }

  /**
   * Set up event listeners between components
   */
  private setupEventListeners(): void {
    this.logger.info('Setting up event listeners...');

    // Context change events
    this.eventEmitter.on('context:changed', async (data) => {
      this.logger.debug('Context changed, updating AI coordination');
      await this.aiCoordination?.updateContext(data);
    });

    // AI operation events
    this.eventEmitter.on('ai:operation:started', (data) => {
      this.uiManager?.showAIOperationStatus(data);
    });

    this.eventEmitter.on('ai:operation:completed', (data) => {
      this.uiManager?.updateAIOperationStatus(data);
    });

    this.eventEmitter.on('ai:operation:failed', (data) => {
      this.uiManager?.showAIOperationError(data);
    });

    // Configuration change events
    this.eventEmitter.on('config:changed', async (data) => {
      this.logger.debug('Configuration changed, updating components');
      await this.handleConfigurationChange(data);
    });

    // Automation events
    this.eventEmitter.on('automation:task:started', (data) => {
      this.uiManager?.showAutomationStatus(data);
    });

    this.eventEmitter.on('automation:task:completed', (data) => {
      this.uiManager?.updateAutomationStatus(data);
    });

    this.logger.info('Event listeners set up');
  }

  /**
   * Register workspace event listeners
   */
  private registerWorkspaceListeners(): void {
    this.logger.info('Registering workspace listeners...');

    // File system watchers
    const fileWatcher = vscode.workspace.createFileSystemWatcher('**/*');
    
    fileWatcher.onDidCreate(async (uri) => {
      await this.contextManager?.handleFileCreated(uri);
    });

    fileWatcher.onDidChange(async (uri) => {
      await this.contextManager?.handleFileChanged(uri);
    });

    fileWatcher.onDidDelete(async (uri) => {
      await this.contextManager?.handleFileDeleted(uri);
    });

    this.disposables.push(fileWatcher);

    // Text document listeners
    this.disposables.push(
      vscode.workspace.onDidOpenTextDocument(async (document) => {
        await this.contextManager?.handleDocumentOpened(document);
      })
    );

    this.disposables.push(
      vscode.workspace.onDidChangeTextDocument(async (event) => {
        await this.contextManager?.handleDocumentChanged(event);
      })
    );

    this.disposables.push(
      vscode.workspace.onDidSaveTextDocument(async (document) => {
        await this.contextManager?.handleDocumentSaved(document);
      })
    );

    // Workspace folder listeners
    this.disposables.push(
      vscode.workspace.onDidChangeWorkspaceFolders(async (event) => {
        await this.contextManager?.handleWorkspaceFoldersChanged(event);
      })
    );

    this.logger.info('Workspace listeners registered');
  }

  /**
   * Handle configuration changes
   */
  private async handleConfigurationChange(data: any): Promise<void> {
    try {
      // Update AI coordination with new configuration
      await this.aiCoordination?.updateConfiguration(data);
      
      // Update automation engine with new configuration
      await this.automationEngine?.updateConfiguration(data);
      
      // Update UI with new configuration
      await this.uiManager?.updateConfiguration(data);
      
      this.logger.info('Configuration change handled successfully');
    } catch (error) {
      this.logger.error('Failed to handle configuration change', error);
      ErrorHandler.handleError(error, 'Configuration update failed');
    }
  }

  /**
   * Get the context manager instance
   */
  getContextManager(): ContextManager | undefined {
    return this.contextManager;
  }

  /**
   * Get the AI coordination engine instance
   */
  getAICoordination(): AICoordinationEngine | undefined {
    return this.aiCoordination;
  }

  /**
   * Get the UI manager instance
   */
  getUIManager(): UIManager | undefined {
    return this.uiManager;
  }

  /**
   * Get the automation engine instance
   */
  getAutomationEngine(): AutomationEngine | undefined {
    return this.automationEngine;
  }

  /**
   * Get the event emitter instance
   */
  getEventEmitter(): EventEmitter {
    return this.eventEmitter;
  }

  /**
   * Check if the extension is initialized
   */
  isExtensionInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Dispose of all resources
   */
  dispose(): void {
    if (this.isDisposed) {
      return;
    }

    this.logger.info('Disposing Dual Code extension...');

    // Dispose all registered disposables
    this.disposables.forEach(disposable => {
      try {
        disposable.dispose();
      } catch (error) {
        this.logger.error('Error disposing component', error);
      }
    });

    this.disposables.length = 0;
    this.isDisposed = true;
    this.isInitialized = false;

    this.logger.info('Dual Code extension disposed');
  }
}

