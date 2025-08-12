import * as vscode from 'vscode';
import { Logger } from '../utils/Logger';
import { EventEmitter } from '../utils/EventEmitter';

/**
 * AI collaboration modes
 */
export enum AIMode {
  AUTO = 'auto',
  CONSENSUS = 'consensus',
  PARALLEL = 'parallel',
  SEQUENTIAL = 'sequential',
  GPT5_ONLY = 'gpt5-only',
  CLAUDE_ONLY = 'claude-only'
}

/**
 * Status bar item types
 */
export enum StatusBarItemType {
  AI_MODE = 'ai-mode',
  CONTEXT_STATUS = 'context-status',
  AUTOMATION_STATUS = 'automation-status',
  TOOL_STATUS = 'tool-status'
}

/**
 * Status bar manager for VS Code extension
 */
export class StatusBarManager implements vscode.Disposable {
  private readonly logger = Logger.getInstance();
  private readonly eventEmitter = EventEmitter.getInstance();
  private statusBarItems = new Map<StatusBarItemType, vscode.StatusBarItem>();
  private currentAIMode: AIMode = AIMode.AUTO;
  private contextLoaded = false;
  private automationRunning = false;
  private activeTools = 0;

  constructor() {
    this.logger.info('StatusBarManager instance created');
    this.initializeStatusBarItems();
    this.setupEventListeners();
  }

  /**
   * Initialize all status bar items
   */
  private initializeStatusBarItems(): void {
    // AI Mode selector
    const aiModeItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      100
    );
    aiModeItem.command = 'dualCode.selectAIMode';
    aiModeItem.tooltip = 'Select AI collaboration mode';
    this.statusBarItems.set(StatusBarItemType.AI_MODE, aiModeItem);

    // Context status
    const contextItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      99
    );
    contextItem.command = 'dualCode.showContextStatus';
    contextItem.tooltip = 'Project context status';
    this.statusBarItems.set(StatusBarItemType.CONTEXT_STATUS, contextItem);

    // Automation status
    const automationItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      98
    );
    automationItem.command = 'dualCode.showAutomationStatus';
    automationItem.tooltip = 'Automation engine status';
    this.statusBarItems.set(StatusBarItemType.AUTOMATION_STATUS, automationItem);

    // Tool status
    const toolItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      97
    );
    toolItem.command = 'dualCode.showActiveTools';
    toolItem.tooltip = 'Active AI tools';
    this.statusBarItems.set(StatusBarItemType.TOOL_STATUS, toolItem);

    this.updateAllStatusItems();
    this.showAllStatusItems();

    this.logger.debug('Status bar items initialized');
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    // Listen for AI mode changes
    this.eventEmitter.on('ai-mode-changed', (mode: AIMode) => {
      this.setAIMode(mode);
    });

    // Listen for context changes
    this.eventEmitter.on('context-loaded', () => {
      this.setContextLoaded(true);
    });

    this.eventEmitter.on('context-unloaded', () => {
      this.setContextLoaded(false);
    });

    // Listen for automation changes
    this.eventEmitter.on('automation-started', () => {
      this.setAutomationRunning(true);
    });

    this.eventEmitter.on('automation-stopped', () => {
      this.setAutomationRunning(false);
    });

    // Listen for tool activity
    this.eventEmitter.on('tool-started', () => {
      this.incrementActiveTools();
    });

    this.eventEmitter.on('tool-completed', () => {
      this.decrementActiveTools();
    });

    this.logger.debug('Event listeners setup completed');
  }

  /**
   * Set AI collaboration mode
   */
  setAIMode(mode: AIMode): void {
    this.currentAIMode = mode;
    this.updateAIModeItem();
    this.logger.debug('AI mode changed', { mode });
  }

  /**
   * Get current AI mode
   */
  getAIMode(): AIMode {
    return this.currentAIMode;
  }

  /**
   * Set context loaded status
   */
  setContextLoaded(loaded: boolean): void {
    this.contextLoaded = loaded;
    this.updateContextItem();
    this.logger.debug('Context status changed', { loaded });
  }

  /**
   * Set automation running status
   */
  setAutomationRunning(running: boolean): void {
    this.automationRunning = running;
    this.updateAutomationItem();
    this.logger.debug('Automation status changed', { running });
  }

  /**
   * Increment active tools count
   */
  incrementActiveTools(): void {
    this.activeTools++;
    this.updateToolItem();
    this.logger.debug('Active tools incremented', { count: this.activeTools });
  }

  /**
   * Decrement active tools count
   */
  decrementActiveTools(): void {
    this.activeTools = Math.max(0, this.activeTools - 1);
    this.updateToolItem();
    this.logger.debug('Active tools decremented', { count: this.activeTools });
  }

  /**
   * Update AI mode status bar item
   */
  private updateAIModeItem(): void {
    const item = this.statusBarItems.get(StatusBarItemType.AI_MODE);
    if (!item) return;

    const modeConfig = this.getAIModeConfig(this.currentAIMode);
    item.text = `$(${modeConfig.icon}) ${modeConfig.label}`;
    item.backgroundColor = modeConfig.backgroundColor;
    item.tooltip = `AI Mode: ${modeConfig.description}\n\nClick to change mode`;
  }

  /**
   * Update context status bar item
   */
  private updateContextItem(): void {
    const item = this.statusBarItems.get(StatusBarItemType.CONTEXT_STATUS);
    if (!item) return;

    if (this.contextLoaded) {
      item.text = '$(database) Context';
      item.backgroundColor = undefined;
      item.tooltip = 'Project context loaded\n\nClick for details';
    } else {
      item.text = '$(database) No Context';
      item.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
      item.tooltip = 'Project context not loaded\n\nClick to load context';
    }
  }

  /**
   * Update automation status bar item
   */
  private updateAutomationItem(): void {
    const item = this.statusBarItems.get(StatusBarItemType.AUTOMATION_STATUS);
    if (!item) return;

    if (this.automationRunning) {
      item.text = '$(sync~spin) Auto';
      item.backgroundColor = new vscode.ThemeColor('statusBarItem.prominentBackground');
      item.tooltip = 'Automation engine running\n\nClick for details';
    } else {
      item.text = '$(sync) Auto';
      item.backgroundColor = undefined;
      item.tooltip = 'Automation engine idle\n\nClick to start automation';
    }
  }

  /**
   * Update tool status bar item
   */
  private updateToolItem(): void {
    const item = this.statusBarItems.get(StatusBarItemType.TOOL_STATUS);
    if (!item) return;

    if (this.activeTools > 0) {
      item.text = `$(tools) ${this.activeTools}`;
      item.backgroundColor = new vscode.ThemeColor('statusBarItem.prominentBackground');
      item.tooltip = `${this.activeTools} AI tool${this.activeTools > 1 ? 's' : ''} running\n\nClick for details`;
    } else {
      item.text = '$(tools) Tools';
      item.backgroundColor = undefined;
      item.tooltip = 'No active AI tools\n\nClick to view available tools';
    }
  }

  /**
   * Update all status bar items
   */
  private updateAllStatusItems(): void {
    this.updateAIModeItem();
    this.updateContextItem();
    this.updateAutomationItem();
    this.updateToolItem();
  }

  /**
   * Show all status bar items
   */
  private showAllStatusItems(): void {
    for (const item of this.statusBarItems.values()) {
      item.show();
    }
    this.logger.debug('All status bar items shown');
  }

  /**
   * Hide all status bar items
   */
  private hideAllStatusItems(): void {
    for (const item of this.statusBarItems.values()) {
      item.hide();
    }
    this.logger.debug('All status bar items hidden');
  }

  /**
   * Get AI mode configuration
   */
  private getAIModeConfig(mode: AIMode): {
    icon: string;
    label: string;
    description: string;
    backgroundColor?: vscode.ThemeColor;
  } {
    switch (mode) {
      case AIMode.AUTO:
        return {
          icon: 'zap',
          label: 'Auto',
          description: 'Intelligent AI routing - automatically selects optimal AI for each task'
        };
      case AIMode.CONSENSUS:
        return {
          icon: 'organization',
          label: 'Consensus',
          description: 'All AIs collaborate - maximum power and quality',
          backgroundColor: new vscode.ThemeColor('statusBarItem.prominentBackground')
        };
      case AIMode.PARALLEL:
        return {
          icon: 'git-branch',
          label: 'Parallel',
          description: 'Multiple AIs work simultaneously - fast and comprehensive'
        };
      case AIMode.SEQUENTIAL:
        return {
          icon: 'arrow-right',
          label: 'Sequential',
          description: 'AIs work in sequence - structured collaboration'
        };
      case AIMode.GPT5_ONLY:
        return {
          icon: 'rocket',
          label: 'GPT-5',
          description: 'GPT-5 only - strategic thinking and innovation'
        };
      case AIMode.CLAUDE_ONLY:
        return {
          icon: 'shield',
          label: 'Claude',
          description: 'Claude only - quality focus and security'
        };
      default:
        return {
          icon: 'question',
          label: 'Unknown',
          description: 'Unknown AI mode'
        };
    }
  }

  /**
   * Show AI mode selection quick pick
   */
  async showAIModeSelector(): Promise<AIMode | undefined> {
    const modes = Object.values(AIMode);
    const items: vscode.QuickPickItem[] = modes.map(mode => {
      const config = this.getAIModeConfig(mode);
      return {
        label: `$(${config.icon}) ${config.label}`,
        description: config.description,
        detail: mode === this.currentAIMode ? '• Currently selected' : undefined,
        picked: mode === this.currentAIMode
      };
    });

    const selected = await vscode.window.showQuickPick(items, {
      title: 'Select AI Collaboration Mode',
      placeHolder: 'Choose how AIs should work together',
      matchOnDescription: true,
      canPickMany: false
    });

    if (selected) {
      const selectedMode = modes[items.indexOf(selected)];
      this.setAIMode(selectedMode);
      this.eventEmitter.emit('ai-mode-selected', selectedMode);
      return selectedMode;
    }

    return undefined;
  }

  /**
   * Show context status details
   */
  async showContextStatus(): Promise<void> {
    if (this.contextLoaded) {
      // Show context details
      const action = await vscode.window.showInformationMessage(
        'Project context is loaded and ready',
        'View Details',
        'Refresh Context',
        'Clear Context'
      );

      switch (action) {
        case 'View Details':
          this.eventEmitter.emit('show-context-details');
          break;
        case 'Refresh Context':
          this.eventEmitter.emit('refresh-context');
          break;
        case 'Clear Context':
          this.eventEmitter.emit('clear-context');
          break;
      }
    } else {
      // Offer to load context
      const action = await vscode.window.showWarningMessage(
        'Project context is not loaded. AI tools may not work optimally.',
        'Load Context',
        'Auto-Load Context'
      );

      switch (action) {
        case 'Load Context':
          this.eventEmitter.emit('load-context');
          break;
        case 'Auto-Load Context':
          this.eventEmitter.emit('enable-auto-context');
          break;
      }
    }
  }

  /**
   * Show automation status details
   */
  async showAutomationStatus(): Promise<void> {
    if (this.automationRunning) {
      // Show running automation details
      const action = await vscode.window.showInformationMessage(
        'Automation engine is running',
        'View Progress',
        'Stop Automation',
        'View Logs'
      );

      switch (action) {
        case 'View Progress':
          this.eventEmitter.emit('show-automation-progress');
          break;
        case 'Stop Automation':
          this.eventEmitter.emit('stop-automation');
          break;
        case 'View Logs':
          this.eventEmitter.emit('show-automation-logs');
          break;
      }
    } else {
      // Offer to start automation
      const action = await vscode.window.showInformationMessage(
        'Automation engine is idle',
        'Start Automation',
        'Configure Automation',
        'View History'
      );

      switch (action) {
        case 'Start Automation':
          this.eventEmitter.emit('start-automation');
          break;
        case 'Configure Automation':
          this.eventEmitter.emit('configure-automation');
          break;
        case 'View History':
          this.eventEmitter.emit('show-automation-history');
          break;
      }
    }
  }

  /**
   * Show active tools details
   */
  async showActiveTools(): Promise<void> {
    if (this.activeTools > 0) {
      // Show active tools
      const action = await vscode.window.showInformationMessage(
        `${this.activeTools} AI tool${this.activeTools > 1 ? 's' : ''} currently running`,
        'View Details',
        'Stop All Tools'
      );

      switch (action) {
        case 'View Details':
          this.eventEmitter.emit('show-active-tools');
          break;
        case 'Stop All Tools':
          this.eventEmitter.emit('stop-all-tools');
          break;
      }
    } else {
      // Show available tools
      const action = await vscode.window.showInformationMessage(
        'No AI tools currently running',
        'Browse Tools',
        'Quick Actions',
        'Tool History'
      );

      switch (action) {
        case 'Browse Tools':
          this.eventEmitter.emit('browse-tools');
          break;
        case 'Quick Actions':
          this.eventEmitter.emit('show-quick-actions');
          break;
        case 'Tool History':
          this.eventEmitter.emit('show-tool-history');
          break;
      }
    }
  }

  /**
   * Set status message temporarily
   */
  setTemporaryStatus(message: string, duration: number = 3000): void {
    const tempItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      95
    );
    tempItem.text = message;
    tempItem.show();

    setTimeout(() => {
      tempItem.dispose();
    }, duration);
  }

  /**
   * Show progress in status bar
   */
  showProgress(title: string, task: (progress: vscode.Progress<{ message?: string; increment?: number }>) => Promise<void>): Promise<void> {
    return vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Window,
        title,
        cancellable: false
      },
      task
    );
  }

  /**
   * Dispose of all status bar items
   */
  dispose(): void {
    this.logger.info('Disposing StatusBarManager...');
    
    for (const item of this.statusBarItems.values()) {
      item.dispose();
    }
    
    this.statusBarItems.clear();
    this.logger.info('StatusBarManager disposed');
  }
}

