import * as vscode from 'vscode';
import * as path from 'path';
import { ContextManager } from '../core/ContextManager';
import { EnhancedGPT5Tools } from '../tools/EnhancedGPT5Tools';
import { Logger } from '../utils/Logger';
import { EventEmitter } from '../utils/EventEmitter';

/**
 * Tree item types
 */
export enum TreeItemType {
  CATEGORY = 'category',
  TOOL = 'tool',
  FILE = 'file',
  CONTEXT = 'context',
  STATUS = 'status'
}

/**
 * Custom tree item
 */
export class DualCodeTreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly type: TreeItemType,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly command?: vscode.Command,
    public readonly contextValue?: string,
    public readonly tooltip?: string,
    public readonly description?: string,
    public readonly iconPath?: string | vscode.ThemeIcon,
    public readonly data?: any
  ) {
    super(label, collapsibleState);
    
    this.tooltip = tooltip || label;
    this.description = description;
    this.contextValue = contextValue || type;
    this.iconPath = iconPath;
  }
}

/**
 * Tree view provider for Dual Code extension
 */
export class TreeViewProvider implements vscode.TreeDataProvider<DualCodeTreeItem> {
  private readonly logger = Logger.getInstance();
  private readonly eventEmitter = EventEmitter.getInstance();
  private readonly _onDidChangeTreeData = new vscode.EventEmitter<DualCodeTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(
    private readonly contextManager: ContextManager,
    private readonly gpt5Tools: EnhancedGPT5Tools
  ) {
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
  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  /**
   * Get tree item
   */
  getTreeItem(element: DualCodeTreeItem): vscode.TreeItem {
    return element;
  }

  /**
   * Get children of tree item
   */
  async getChildren(element?: DualCodeTreeItem): Promise<DualCodeTreeItem[]> {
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
  private async getRootItems(): Promise<DualCodeTreeItem[]> {
    const items: DualCodeTreeItem[] = [];

    // Project status
    const contextSummary = await this.contextManager.getContextSummary();
    const statusIcon = contextSummary.loaded ? 
      new vscode.ThemeIcon('check', new vscode.ThemeColor('charts.green')) :
      new vscode.ThemeIcon('warning', new vscode.ThemeColor('charts.yellow'));

    items.push(new DualCodeTreeItem(
      'Project Status',
      TreeItemType.STATUS,
      vscode.TreeItemCollapsibleState.Expanded,
      undefined,
      'status',
      `Context: ${contextSummary.loaded ? 'Loaded' : 'Not Loaded'}`,
      `${contextSummary.chunksCount || 0} chunks, ${contextSummary.totalTokens || 0} tokens`,
      statusIcon
    ));

    // Context information
    items.push(new DualCodeTreeItem(
      'Project Context',
      TreeItemType.CONTEXT,
      vscode.TreeItemCollapsibleState.Collapsed,
      undefined,
      'context',
      'View project context information',
      undefined,
      new vscode.ThemeIcon('folder-library')
    ));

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
      items.push(new DualCodeTreeItem(
        category.name,
        TreeItemType.CATEGORY,
        vscode.TreeItemCollapsibleState.Collapsed,
        undefined,
        'category',
        `${category.description} available`,
        category.description,
        new vscode.ThemeIcon(category.icon),
        { tools: category.tools }
      ));
    }

    return items;
  }

  /**
   * Get category children (tools)
   */
  private getCategoryChildren(category: DualCodeTreeItem): DualCodeTreeItem[] {
    const tools = category.data?.tools || [];
    const items: DualCodeTreeItem[] = [];

    for (const toolId of tools) {
      const toolInfo = this.gpt5Tools.getToolInfo(toolId);
      if (toolInfo) {
        items.push(new DualCodeTreeItem(
          toolInfo.name,
          TreeItemType.TOOL,
          vscode.TreeItemCollapsibleState.None,
          {
            command: `dualCode.${toolId.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())}`,
            title: `Run ${toolInfo.name}`,
            arguments: []
          },
          'tool',
          toolInfo.description,
          undefined,
          new vscode.ThemeIcon('tools'),
          { toolId, toolInfo }
        ));
      }
    }

    return items;
  }

  /**
   * Get context children
   */
  private async getContextChildren(): Promise<DualCodeTreeItem[]> {
    const items: DualCodeTreeItem[] = [];
    const contextSummary = await this.contextManager.getContextSummary();

    // Context status
    items.push(new DualCodeTreeItem(
      `Status: ${contextSummary.loaded ? 'Loaded' : 'Not Loaded'}`,
      TreeItemType.STATUS,
      vscode.TreeItemCollapsibleState.None,
      contextSummary.loaded ? undefined : {
        command: 'dualCode.loadContext',
        title: 'Load Context'
      },
      'context-status',
      contextSummary.loaded ? 'Context is loaded and ready' : 'Click to load context',
      undefined,
      contextSummary.loaded ? 
        new vscode.ThemeIcon('check', new vscode.ThemeColor('charts.green')) :
        new vscode.ThemeIcon('warning', new vscode.ThemeColor('charts.yellow'))
    ));

    if (contextSummary.loaded) {
      // Context statistics
      items.push(new DualCodeTreeItem(
        `Chunks: ${contextSummary.chunksCount || 0}`,
        TreeItemType.STATUS,
        vscode.TreeItemCollapsibleState.None,
        undefined,
        'context-chunks',
        'Number of context chunks loaded',
        undefined,
        new vscode.ThemeIcon('symbol-array')
      ));

      items.push(new DualCodeTreeItem(
        `Tokens: ${contextSummary.totalTokens || 0}`,
        TreeItemType.STATUS,
        vscode.TreeItemCollapsibleState.None,
        undefined,
        'context-tokens',
        'Total tokens in context',
        undefined,
        new vscode.ThemeIcon('symbol-numeric')
      ));

      items.push(new DualCodeTreeItem(
        `Updated: ${contextSummary.lastUpdated?.toLocaleString() || 'Never'}`,
        TreeItemType.STATUS,
        vscode.TreeItemCollapsibleState.None,
        {
          command: 'dualCode.refreshContext',
          title: 'Refresh Context'
        },
        'context-updated',
        'Last context update time - click to refresh',
        undefined,
        new vscode.ThemeIcon('refresh')
      ));

      // Context actions
      items.push(new DualCodeTreeItem(
        'Refresh Context',
        TreeItemType.STATUS,
        vscode.TreeItemCollapsibleState.None,
        {
          command: 'dualCode.refreshContext',
          title: 'Refresh Context'
        },
        'context-refresh',
        'Refresh the project context',
        undefined,
        new vscode.ThemeIcon('refresh')
      ));

      items.push(new DualCodeTreeItem(
        'Clear Context',
        TreeItemType.STATUS,
        vscode.TreeItemCollapsibleState.None,
        {
          command: 'dualCode.clearContext',
          title: 'Clear Context'
        },
        'context-clear',
        'Clear the project context',
        undefined,
        new vscode.ThemeIcon('trash')
      ));
    }

    return items;
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    this.logger.info('Disposing TreeViewProvider...');
    this._onDidChangeTreeData.dispose();
    this.logger.info('TreeViewProvider disposed');
  }
}

/**
 * Tree view manager for registering and managing tree views
 */
export class TreeViewManager {
  private readonly logger = Logger.getInstance();
  private readonly treeViews = new Map<string, vscode.TreeView<DualCodeTreeItem>>();

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly contextManager: ContextManager,
    private readonly gpt5Tools: EnhancedGPT5Tools
  ) {
    this.logger.info('TreeViewManager instance created');
  }

  /**
   * Register tree views
   */
  public registerTreeViews(): void {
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
  private setupTreeViewHandlers(
    treeView: vscode.TreeView<DualCodeTreeItem>,
    provider: TreeViewProvider
  ): void {
    // Handle tree view selection
    treeView.onDidChangeSelection((e) => {
      if (e.selection.length > 0) {
        const item = e.selection[0];
        this.logger.debug(`Tree item selected: ${item.label} (${item.type})`);
        
        // Emit selection event
        const eventEmitter = EventEmitter.getInstance();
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
  public getTreeView(name: string): vscode.TreeView<DualCodeTreeItem> | undefined {
    return this.treeViews.get(name);
  }

  /**
   * Refresh all tree views
   */
  public refreshAll(): void {
    this.logger.info('Refreshing all tree views...');
    
    for (const [name, treeView] of this.treeViews) {
      // Tree views are refreshed through their data providers
      this.logger.debug(`Refreshing tree view: ${name}`);
    }
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    this.logger.info('Disposing TreeViewManager...');
    
    for (const [name, treeView] of this.treeViews) {
      treeView.dispose();
    }
    
    this.treeViews.clear();
    this.logger.info('TreeViewManager disposed');
  }
}

