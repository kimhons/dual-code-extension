import * as vscode from 'vscode';
import { ContextManager } from '../core/ContextManager';
import { EnhancedGPT5Tools } from '../tools/EnhancedGPT5Tools';
/**
 * Tree item types
 */
export declare enum TreeItemType {
    CATEGORY = "category",
    TOOL = "tool",
    FILE = "file",
    CONTEXT = "context",
    STATUS = "status"
}
/**
 * Custom tree item
 */
export declare class DualCodeTreeItem extends vscode.TreeItem {
    readonly label: string;
    readonly type: TreeItemType;
    readonly collapsibleState: vscode.TreeItemCollapsibleState;
    readonly command?: vscode.Command;
    readonly contextValue?: string;
    readonly tooltip?: string;
    readonly description?: string;
    readonly iconPath?: string | vscode.ThemeIcon;
    readonly data?: any;
    constructor(label: string, type: TreeItemType, collapsibleState: vscode.TreeItemCollapsibleState, command?: vscode.Command, contextValue?: string, tooltip?: string, description?: string, iconPath?: string | vscode.ThemeIcon, data?: any);
}
/**
 * Tree view provider for Dual Code extension
 */
export declare class TreeViewProvider implements vscode.TreeDataProvider<DualCodeTreeItem> {
    private readonly contextManager;
    private readonly gpt5Tools;
    private readonly logger;
    private readonly eventEmitter;
    private readonly _onDidChangeTreeData;
    readonly onDidChangeTreeData: vscode.Event<void | DualCodeTreeItem>;
    constructor(contextManager: ContextManager, gpt5Tools: EnhancedGPT5Tools);
    /**
     * Refresh the tree view
     */
    refresh(): void;
    /**
     * Get tree item
     */
    getTreeItem(element: DualCodeTreeItem): vscode.TreeItem;
    /**
     * Get children of tree item
     */
    getChildren(element?: DualCodeTreeItem): Promise<DualCodeTreeItem[]>;
    /**
     * Get root level items
     */
    private getRootItems;
    /**
     * Get category children (tools)
     */
    private getCategoryChildren;
    /**
     * Get context children
     */
    private getContextChildren;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
/**
 * Tree view manager for registering and managing tree views
 */
export declare class TreeViewManager {
    private readonly context;
    private readonly contextManager;
    private readonly gpt5Tools;
    private readonly logger;
    private readonly treeViews;
    constructor(context: vscode.ExtensionContext, contextManager: ContextManager, gpt5Tools: EnhancedGPT5Tools);
    /**
     * Register tree views
     */
    registerTreeViews(): void;
    /**
     * Set up tree view event handlers
     */
    private setupTreeViewHandlers;
    /**
     * Get tree view by name
     */
    getTreeView(name: string): vscode.TreeView<DualCodeTreeItem> | undefined;
    /**
     * Refresh all tree views
     */
    refreshAll(): void;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=TreeViewProvider.d.ts.map