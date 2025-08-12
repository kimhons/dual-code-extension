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
exports.TreeViewManager = exports.TreeViewProvider = exports.DualCodeTreeItem = exports.TreeItemType = void 0;
const vscode = __importStar(require("vscode"));
const Logger_1 = require("../utils/Logger");
const EventEmitter_1 = require("../utils/EventEmitter");
/**
 * Tree item types
 */
var TreeItemType;
(function (TreeItemType) {
    TreeItemType["CATEGORY"] = "category";
    TreeItemType["TOOL"] = "tool";
    TreeItemType["FILE"] = "file";
    TreeItemType["CONTEXT"] = "context";
    TreeItemType["STATUS"] = "status";
})(TreeItemType || (exports.TreeItemType = TreeItemType = {}));
/**
 * Custom tree item
 */
class DualCodeTreeItem extends vscode.TreeItem {
    constructor(label, type, collapsibleState, command, contextValue, tooltip, description, iconPath, data) {
        super(label, collapsibleState);
        this.label = label;
        this.type = type;
        this.collapsibleState = collapsibleState;
        this.command = command;
        this.contextValue = contextValue;
        this.tooltip = tooltip;
        this.description = description;
        this.iconPath = iconPath;
        this.data = data;
        this.tooltip = tooltip || label;
        this.description = description;
        this.contextValue = contextValue || type;
        this.iconPath = iconPath;
    }
}
exports.DualCodeTreeItem = DualCodeTreeItem;
/**
 * Tree view provider for Dual Code extension
 */
class TreeViewProvider {
    constructor(contextManager, gpt5Tools) {
        this.contextManager = contextManager;
        this.gpt5Tools = gpt5Tools;
        this.logger = Logger_1.Logger.getInstance();
        this.eventEmitter = EventEmitter_1.EventEmitter.getInstance();
        this._onDidChangeTreeData = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChangeTreeData.event;
        this.logger.info('TreeViewProvider instance created');
        // Listen for events that should refresh the tree
        this.eventEmitter.on('context-loaded', () => this.refresh());
        this.eventEmitter.on('context-updated', () => this.refresh());
        this.eventEmitter.on('ai-mode-changed', () => this.refresh());
        this.eventEmitter.on('tool-executed', () => this.refresh());
    }
    /**
     * Refresh the tree view
     */
    refresh() {
        this._onDidChangeTreeData.fire();
    }
    /**
     * Get tree item
     */
    getTreeItem(element) {
        return element;
    }
    /**
     * Get children of tree item
     */
    async getChildren(element) {
        if (!element) {
            // Root level items
            return this.getRootItems();
        }
        switch (element.type) {
            case TreeItemType.CATEGORY:
                return this.getCategoryChildren(element);
            case TreeItemType.CONTEXT:
                return this.getContextChildren();
            default:
                return [];
        }
    }
    /**
     * Get root level items
     */
    async getRootItems() {
        const items = [];
        // Project status
        const contextSummary = await this.contextManager.getContextSummary();
        const statusIcon = contextSummary.loaded ?
            new vscode.ThemeIcon('check', new vscode.ThemeColor('charts.green')) :
            new vscode.ThemeIcon('warning', new vscode.ThemeColor('charts.yellow'));
        items.push(new DualCodeTreeItem('Project Status', TreeItemType.STATUS, vscode.TreeItemCollapsibleState.Expanded, undefined, 'status', `Context: ${contextSummary.loaded ? 'Loaded' : 'Not Loaded'}`, `${contextSummary.chunksCount || 0} chunks, ${contextSummary.totalTokens || 0} tokens`, statusIcon));
        // Context information
        items.push(new DualCodeTreeItem('Project Context', TreeItemType.CONTEXT, vscode.TreeItemCollapsibleState.Collapsed, undefined, 'context', 'View project context information', undefined, new vscode.ThemeIcon('folder-library')));
        // AI Tools categories
        const toolCategories = [
            {
                name: 'Architectural Tools',
                icon: 'symbol-structure',
                description: '4 tools',
                tools: ['architectural-designer', 'system-planner', 'pattern-analyzer', 'scalability-engineer']
            },
            {
                name: 'Performance Tools',
                icon: 'dashboard',
                description: '4 tools',
                tools: ['performance-optimizer', 'bottleneck-detector', 'resource-analyzer', 'load-tester']
            },
            {
                name: 'Innovation Tools',
                icon: 'lightbulb',
                description: '4 tools',
                tools: ['solution-innovator', 'technology-scout', 'algorithm-designer', 'integration-specialist']
            },
            {
                name: 'Debugging Tools',
                icon: 'bug',
                description: '4 tools',
                tools: ['deep-debugger', 'complexity-analyzer', 'dependency-mapper', 'security-scanner']
            },
            {
                name: 'Automation Tools',
                icon: 'gear',
                description: '4 tools',
                tools: ['workflow-automator', 'cicd-engineer', 'deployment-orchestrator', 'test-automator']
            },
            {
                name: 'Strategic Tools',
                icon: 'graph',
                description: '4 tools',
                tools: ['tech-advisor', 'roadmap-planner', 'risk-assessor', 'decision-maker']
            }
        ];
        for (const category of toolCategories) {
            items.push(new DualCodeTreeItem(category.name, TreeItemType.CATEGORY, vscode.TreeItemCollapsibleState.Collapsed, undefined, 'category', `${category.description} available`, category.description, new vscode.ThemeIcon(category.icon), { tools: category.tools }));
        }
        return items;
    }
    /**
     * Get category children (tools)
     */
    getCategoryChildren(category) {
        const tools = category.data?.tools || [];
        const items = [];
        for (const toolId of tools) {
            const toolInfo = this.gpt5Tools.getToolInfo(toolId);
            if (toolInfo) {
                items.push(new DualCodeTreeItem(toolInfo.name, TreeItemType.TOOL, vscode.TreeItemCollapsibleState.None, {
                    command: `dualCode.${toolId.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())}`,
                    title: `Run ${toolInfo.name}`,
                    arguments: []
                }, 'tool', toolInfo.description, undefined, new vscode.ThemeIcon('tools'), { toolId, toolInfo }));
            }
        }
        return items;
    }
    /**
     * Get context children
     */
    async getContextChildren() {
        const items = [];
        const contextSummary = await this.contextManager.getContextSummary();
        // Context status
        items.push(new DualCodeTreeItem(`Status: ${contextSummary.loaded ? 'Loaded' : 'Not Loaded'}`, TreeItemType.STATUS, vscode.TreeItemCollapsibleState.None, contextSummary.loaded ? undefined : {
            command: 'dualCode.loadContext',
            title: 'Load Context'
        }, 'context-status', contextSummary.loaded ? 'Context is loaded and ready' : 'Click to load context', undefined, contextSummary.loaded ?
            new vscode.ThemeIcon('check', new vscode.ThemeColor('charts.green')) :
            new vscode.ThemeIcon('warning', new vscode.ThemeColor('charts.yellow'))));
        if (contextSummary.loaded) {
            // Context statistics
            items.push(new DualCodeTreeItem(`Chunks: ${contextSummary.chunksCount || 0}`, TreeItemType.STATUS, vscode.TreeItemCollapsibleState.None, undefined, 'context-chunks', 'Number of context chunks loaded', undefined, new vscode.ThemeIcon('symbol-array')));
            items.push(new DualCodeTreeItem(`Tokens: ${contextSummary.totalTokens || 0}`, TreeItemType.STATUS, vscode.TreeItemCollapsibleState.None, undefined, 'context-tokens', 'Total tokens in context', undefined, new vscode.ThemeIcon('symbol-numeric')));
            items.push(new DualCodeTreeItem(`Updated: ${contextSummary.lastUpdated?.toLocaleString() || 'Never'}`, TreeItemType.STATUS, vscode.TreeItemCollapsibleState.None, {
                command: 'dualCode.refreshContext',
                title: 'Refresh Context'
            }, 'context-updated', 'Last context update time - click to refresh', undefined, new vscode.ThemeIcon('refresh')));
            // Context actions
            items.push(new DualCodeTreeItem('Refresh Context', TreeItemType.STATUS, vscode.TreeItemCollapsibleState.None, {
                command: 'dualCode.refreshContext',
                title: 'Refresh Context'
            }, 'context-refresh', 'Refresh the project context', undefined, new vscode.ThemeIcon('refresh')));
            items.push(new DualCodeTreeItem('Clear Context', TreeItemType.STATUS, vscode.TreeItemCollapsibleState.None, {
                command: 'dualCode.clearContext',
                title: 'Clear Context'
            }, 'context-clear', 'Clear the project context', undefined, new vscode.ThemeIcon('trash')));
        }
        return items;
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing TreeViewProvider...');
        this._onDidChangeTreeData.dispose();
        this.logger.info('TreeViewProvider disposed');
    }
}
exports.TreeViewProvider = TreeViewProvider;
/**
 * Tree view manager for registering and managing tree views
 */
class TreeViewManager {
    constructor(context, contextManager, gpt5Tools) {
        this.context = context;
        this.contextManager = contextManager;
        this.gpt5Tools = gpt5Tools;
        this.logger = Logger_1.Logger.getInstance();
        this.treeViews = new Map();
        this.logger.info('TreeViewManager instance created');
    }
    /**
     * Register tree views
     */
    registerTreeViews() {
        this.logger.info('Registering tree views...');
        // Main tree view provider
        const treeViewProvider = new TreeViewProvider(this.contextManager, this.gpt5Tools);
        // Register main tree view
        const mainTreeView = vscode.window.createTreeView('dualCode.mainView', {
            treeDataProvider: treeViewProvider,
            showCollapseAll: true,
            canSelectMany: false
        });
        this.treeViews.set('main', mainTreeView);
        this.context.subscriptions.push(mainTreeView);
        // Register tools tree view
        const toolsTreeView = vscode.window.createTreeView('dualCode.toolsView', {
            treeDataProvider: treeViewProvider,
            showCollapseAll: true,
            canSelectMany: false
        });
        this.treeViews.set('tools', toolsTreeView);
        this.context.subscriptions.push(toolsTreeView);
        // Register context tree view
        const contextTreeView = vscode.window.createTreeView('dualCode.contextView', {
            treeDataProvider: treeViewProvider,
            showCollapseAll: false,
            canSelectMany: false
        });
        this.treeViews.set('context', contextTreeView);
        this.context.subscriptions.push(contextTreeView);
        // Set up tree view event handlers
        this.setupTreeViewHandlers(mainTreeView, treeViewProvider);
        this.setupTreeViewHandlers(toolsTreeView, treeViewProvider);
        this.setupTreeViewHandlers(contextTreeView, treeViewProvider);
        this.logger.info(`Registered ${this.treeViews.size} tree views`);
    }
    /**
     * Set up tree view event handlers
     */
    setupTreeViewHandlers(treeView, provider) {
        // Handle tree view selection
        treeView.onDidChangeSelection((e) => {
            if (e.selection.length > 0) {
                const item = e.selection[0];
                this.logger.debug(`Tree item selected: ${item.label} (${item.type})`);
                // Emit selection event
                const eventEmitter = EventEmitter_1.EventEmitter.getInstance();
                eventEmitter.emit('tree-item-selected', {
                    label: item.label,
                    type: item.type,
                    data: item.data
                });
            }
        });
        // Handle tree view visibility changes
        treeView.onDidChangeVisibility((e) => {
            this.logger.debug(`Tree view visibility changed: ${e.visible}`);
        });
        // Handle tree view expansion
        treeView.onDidExpandElement((e) => {
            this.logger.debug(`Tree item expanded: ${e.element.label}`);
        });
        // Handle tree view collapse
        treeView.onDidCollapseElement((e) => {
            this.logger.debug(`Tree item collapsed: ${e.element.label}`);
        });
    }
    /**
     * Get tree view by name
     */
    getTreeView(name) {
        return this.treeViews.get(name);
    }
    /**
     * Refresh all tree views
     */
    refreshAll() {
        this.logger.info('Refreshing all tree views...');
        for (const [name, treeView] of this.treeViews) {
            // Tree views are refreshed through their data providers
            this.logger.debug(`Refreshing tree view: ${name}`);
        }
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing TreeViewManager...');
        for (const [name, treeView] of this.treeViews) {
            treeView.dispose();
        }
        this.treeViews.clear();
        this.logger.info('TreeViewManager disposed');
    }
}
exports.TreeViewManager = TreeViewManager;
//# sourceMappingURL=TreeViewProvider.js.map