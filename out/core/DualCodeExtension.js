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
exports.DualCodeExtension = void 0;
const vscode = __importStar(require("vscode"));
const ContextManager_1 = require("./ContextManager");
const AICoordinationEngine_1 = require("../ai/AICoordinationEngine");
const CommandManager_1 = require("./CommandManager");
const UIManager_1 = require("../ui/UIManager");
const AutomationEngine_1 = require("./AutomationEngine");
const Logger_1 = require("../utils/Logger");
const ErrorHandler_1 = require("../utils/ErrorHandler");
const EventEmitter_1 = require("../utils/EventEmitter");
/**
 * Main extension class that orchestrates all components
 */
class DualCodeExtension {
    constructor(context, configManager) {
        this.context = context;
        this.configManager = configManager;
        this.logger = Logger_1.Logger.getInstance();
        this.eventEmitter = new EventEmitter_1.EventEmitter();
        this.disposables = [];
        this.isInitialized = false;
        this.isDisposed = false;
        this.logger.info('DualCodeExtension instance created');
    }
    /**
     * Initialize the extension and all its components
     */
    async initialize() {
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
        }
        catch (error) {
            const errorMessage = 'Failed to initialize Dual Code extension';
            this.logger.error(errorMessage, error);
            ErrorHandler_1.ErrorHandler.handleError(error, errorMessage);
            throw error;
        }
    }
    /**
     * Initialize the context manager
     */
    async initializeContextManager() {
        this.logger.info('Initializing Context Manager...');
        this.contextManager = new ContextManager_1.ContextManager(this.configManager, this.context);
        await this.contextManager.initialize();
        this.disposables.push(this.contextManager);
        this.logger.info('Context Manager initialized');
    }
    /**
     * Initialize the AI coordination engine
     */
    async initializeAICoordination() {
        this.logger.info('Initializing AI Coordination Engine...');
        if (!this.contextManager) {
            throw new Error('Context Manager must be initialized before AI Coordination');
        }
        this.aiCoordination = new AICoordinationEngine_1.AICoordinationEngine(this.configManager, this.contextManager, this.eventEmitter);
        await this.aiCoordination.initialize();
        this.disposables.push(this.aiCoordination);
        this.logger.info('AI Coordination Engine initialized');
    }
    /**
     * Initialize the automation engine
     */
    async initializeAutomationEngine() {
        this.logger.info('Initializing Automation Engine...');
        if (!this.contextManager || !this.aiCoordination) {
            throw new Error('Context Manager and AI Coordination must be initialized before Automation Engine');
        }
        this.automationEngine = new AutomationEngine_1.AutomationEngine(this.configManager, this.contextManager, this.aiCoordination, this.eventEmitter);
        await this.automationEngine.initialize();
        this.disposables.push(this.automationEngine);
        this.logger.info('Automation Engine initialized');
    }
    /**
     * Initialize the UI manager
     */
    async initializeUIManager() {
        this.logger.info('Initializing UI Manager...');
        if (!this.contextManager || !this.aiCoordination) {
            throw new Error('Core components must be initialized before UI Manager');
        }
        this.uiManager = new UIManager_1.UIManager(this.context, this.configManager, this.contextManager, this.aiCoordination, this.eventEmitter);
        await this.uiManager.initialize();
        this.disposables.push(this.uiManager);
        this.logger.info('UI Manager initialized');
    }
    /**
     * Initialize the command manager
     */
    async initializeCommandManager() {
        this.logger.info('Initializing Command Manager...');
        if (!this.contextManager || !this.aiCoordination || !this.uiManager || !this.automationEngine) {
            throw new Error('All core components must be initialized before Command Manager');
        }
        this.commandManager = new CommandManager_1.CommandManager(this.context, this.configManager, this.contextManager, this.aiCoordination, this.uiManager, this.automationEngine, this.eventEmitter);
        await this.commandManager.initialize();
        this.disposables.push(this.commandManager);
        this.logger.info('Command Manager initialized');
    }
    /**
     * Set up event listeners between components
     */
    setupEventListeners() {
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
    registerWorkspaceListeners() {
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
        this.disposables.push(vscode.workspace.onDidOpenTextDocument(async (document) => {
            await this.contextManager?.handleDocumentOpened(document);
        }));
        this.disposables.push(vscode.workspace.onDidChangeTextDocument(async (event) => {
            await this.contextManager?.handleDocumentChanged(event);
        }));
        this.disposables.push(vscode.workspace.onDidSaveTextDocument(async (document) => {
            await this.contextManager?.handleDocumentSaved(document);
        }));
        // Workspace folder listeners
        this.disposables.push(vscode.workspace.onDidChangeWorkspaceFolders(async (event) => {
            await this.contextManager?.handleWorkspaceFoldersChanged(event);
        }));
        this.logger.info('Workspace listeners registered');
    }
    /**
     * Handle configuration changes
     */
    async handleConfigurationChange(data) {
        try {
            // Update AI coordination with new configuration
            await this.aiCoordination?.updateConfiguration(data);
            // Update automation engine with new configuration
            await this.automationEngine?.updateConfiguration(data);
            // Update UI with new configuration
            await this.uiManager?.updateConfiguration(data);
            this.logger.info('Configuration change handled successfully');
        }
        catch (error) {
            this.logger.error('Failed to handle configuration change', error);
            ErrorHandler_1.ErrorHandler.handleError(error, 'Configuration update failed');
        }
    }
    /**
     * Get the context manager instance
     */
    getContextManager() {
        return this.contextManager;
    }
    /**
     * Get the AI coordination engine instance
     */
    getAICoordination() {
        return this.aiCoordination;
    }
    /**
     * Get the UI manager instance
     */
    getUIManager() {
        return this.uiManager;
    }
    /**
     * Get the automation engine instance
     */
    getAutomationEngine() {
        return this.automationEngine;
    }
    /**
     * Get the event emitter instance
     */
    getEventEmitter() {
        return this.eventEmitter;
    }
    /**
     * Check if the extension is initialized
     */
    isExtensionInitialized() {
        return this.isInitialized;
    }
    /**
     * Dispose of all resources
     */
    dispose() {
        if (this.isDisposed) {
            return;
        }
        this.logger.info('Disposing Dual Code extension...');
        // Dispose all registered disposables
        this.disposables.forEach(disposable => {
            try {
                disposable.dispose();
            }
            catch (error) {
                this.logger.error('Error disposing component', error);
            }
        });
        this.disposables.length = 0;
        this.isDisposed = true;
        this.isInitialized = false;
        this.logger.info('Dual Code extension disposed');
    }
}
exports.DualCodeExtension = DualCodeExtension;
//# sourceMappingURL=DualCodeExtension.js.map