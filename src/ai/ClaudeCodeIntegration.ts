import * as vscode from 'vscode';
import { Logger } from '../utils/Logger';
import { ErrorHandler } from '../utils/ErrorHandler';

/**
 * Claude Code command information
 */
interface ClaudeCodeCommand {
  id: string;
  title: string;
  category: string;
  available: boolean;
}

/**
 * Claude Code integration result
 */
interface ClaudeCodeResult {
  success: boolean;
  content?: string;
  error?: string;
  metadata?: any;
}

/**
 * Integrates with the existing Claude Code VS Code extension
 */
export class ClaudeCodeIntegration implements vscode.Disposable {
  private readonly logger = Logger.getInstance();
  private isClaudeCodeAvailable = false;
  private claudeCodeCommands: ClaudeCodeCommand[] = [];
  private claudeCodeExtension?: vscode.Extension<any>;

  constructor() {
    this.logger.info('ClaudeCodeIntegration instance created');
  }

  /**
   * Initialize Claude Code integration
   */
  async initialize(): Promise<void> {
    this.logger.info('Initializing Claude Code integration...');

    try {
      // Check if Claude Code extension is installed
      await this.detectClaudeCodeExtension();
      
      if (this.isClaudeCodeAvailable) {
        // Discover available Claude Code commands
        await this.discoverClaudeCodeCommands();
        this.logger.info(`Claude Code integration initialized with ${this.claudeCodeCommands.length} commands`);
      } else {
        this.logger.info('Claude Code extension not found, running in standalone mode');
      }

    } catch (error) {
      this.logger.error('Failed to initialize Claude Code integration', error);
      // Don't throw error - we can work without Claude Code
    }
  }

  /**
   * Detect if Claude Code extension is installed and active
   */
  private async detectClaudeCodeExtension(): Promise<void> {
    // Common Claude Code extension IDs to check
    const possibleExtensionIds = [
      'anthropic.claude-dev',
      'anthropic.claude-code',
      'claude.claude-dev',
      'claude.claude-code'
    ];

    for (const extensionId of possibleExtensionIds) {
      const extension = vscode.extensions.getExtension(extensionId);
      if (extension) {
        this.claudeCodeExtension = extension;
        
        // Activate the extension if it's not already active
        if (!extension.isActive) {
          try {
            await extension.activate();
          } catch (error) {
            this.logger.warn(`Failed to activate Claude Code extension ${extensionId}`, error);
            continue;
          }
        }
        
        this.isClaudeCodeAvailable = true;
        this.logger.info(`Found Claude Code extension: ${extensionId}`);
        break;
      }
    }
  }

  /**
   * Discover available Claude Code commands
   */
  private async discoverClaudeCodeCommands(): Promise<void> {
    try {
      const allCommands = await vscode.commands.getCommands(true);
      
      // Filter commands that likely belong to Claude Code
      const claudeCommands = allCommands.filter(cmd => 
        cmd.startsWith('claude.') || 
        cmd.startsWith('anthropic.') ||
        cmd.includes('claude') ||
        cmd.includes('anthropic')
      );

      this.claudeCodeCommands = claudeCommands.map(cmd => ({
        id: cmd,
        title: this.formatCommandTitle(cmd),
        category: this.categorizeCommand(cmd),
        available: true
      }));

      this.logger.debug('Discovered Claude Code commands', { 
        commandCount: this.claudeCodeCommands.length,
        commands: this.claudeCodeCommands.map(c => c.id)
      });

    } catch (error) {
      this.logger.error('Failed to discover Claude Code commands', error);
    }
  }

  /**
   * Format command ID into a readable title
   */
  private formatCommandTitle(commandId: string): string {
    return commandId
      .split('.')
      .pop()
      ?.replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase()) || commandId;
  }

  /**
   * Categorize command based on its ID
   */
  private categorizeCommand(commandId: string): string {
    const cmd = commandId.toLowerCase();
    
    if (cmd.includes('chat') || cmd.includes('ask')) return 'chat';
    if (cmd.includes('analyze') || cmd.includes('review')) return 'analysis';
    if (cmd.includes('generate') || cmd.includes('create')) return 'generation';
    if (cmd.includes('refactor') || cmd.includes('improve')) return 'refactoring';
    if (cmd.includes('test') || cmd.includes('debug')) return 'testing';
    if (cmd.includes('security') || cmd.includes('scan')) return 'security';
    
    return 'general';
  }

  /**
   * Execute a Claude Code command
   */
  async executeClaudeCommand(
    commandId: string, 
    ...args: any[]
  ): Promise<ClaudeCodeResult> {
    if (!this.isClaudeCodeAvailable) {
      return {
        success: false,
        error: 'Claude Code extension not available'
      };
    }

    try {
      this.logger.debug(`Executing Claude Code command: ${commandId}`, { args });
      
      const result = await vscode.commands.executeCommand(commandId, ...args);
      
      return {
        success: true,
        content: typeof result === 'string' ? result : JSON.stringify(result),
        metadata: { commandId, args }
      };

    } catch (error) {
      this.logger.error(`Failed to execute Claude Code command: ${commandId}`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        metadata: { commandId, args }
      };
    }
  }

  /**
   * Analyze code using Claude Code
   */
  async analyzeWithClaude(code: string, filePath?: string): Promise<ClaudeCodeResult> {
    const analysisCommands = this.claudeCodeCommands.filter(cmd => 
      cmd.category === 'analysis' || cmd.id.includes('analyze')
    );

    if (analysisCommands.length === 0) {
      return {
        success: false,
        error: 'No Claude Code analysis commands available'
      };
    }

    // Try the first available analysis command
    const command = analysisCommands[0];
    return this.executeClaudeCommand(command.id, code, filePath);
  }

  /**
   * Chat with Claude Code
   */
  async chatWithClaude(message: string, context?: string): Promise<ClaudeCodeResult> {
    const chatCommands = this.claudeCodeCommands.filter(cmd => 
      cmd.category === 'chat' || cmd.id.includes('chat') || cmd.id.includes('ask')
    );

    if (chatCommands.length === 0) {
      return {
        success: false,
        error: 'No Claude Code chat commands available'
      };
    }

    // Try the first available chat command
    const command = chatCommands[0];
    return this.executeClaudeCommand(command.id, message, context);
  }

  /**
   * Generate code using Claude Code
   */
  async generateWithClaude(prompt: string, context?: string): Promise<ClaudeCodeResult> {
    const generationCommands = this.claudeCodeCommands.filter(cmd => 
      cmd.category === 'generation' || cmd.id.includes('generate') || cmd.id.includes('create')
    );

    if (generationCommands.length === 0) {
      return {
        success: false,
        error: 'No Claude Code generation commands available'
      };
    }

    // Try the first available generation command
    const command = generationCommands[0];
    return this.executeClaudeCommand(command.id, prompt, context);
  }

  /**
   * Refactor code using Claude Code
   */
  async refactorWithClaude(code: string, instructions: string): Promise<ClaudeCodeResult> {
    const refactorCommands = this.claudeCodeCommands.filter(cmd => 
      cmd.category === 'refactoring' || cmd.id.includes('refactor') || cmd.id.includes('improve')
    );

    if (refactorCommands.length === 0) {
      return {
        success: false,
        error: 'No Claude Code refactoring commands available'
      };
    }

    // Try the first available refactor command
    const command = refactorCommands[0];
    return this.executeClaudeCommand(command.id, code, instructions);
  }

  /**
   * Security scan using Claude Code
   */
  async securityScanWithClaude(code: string, filePath?: string): Promise<ClaudeCodeResult> {
    const securityCommands = this.claudeCodeCommands.filter(cmd => 
      cmd.category === 'security' || cmd.id.includes('security') || cmd.id.includes('scan')
    );

    if (securityCommands.length === 0) {
      return {
        success: false,
        error: 'No Claude Code security commands available'
      };
    }

    // Try the first available security command
    const command = securityCommands[0];
    return this.executeClaudeCommand(command.id, code, filePath);
  }

  /**
   * Get available Claude Code commands by category
   */
  getCommandsByCategory(category: string): ClaudeCodeCommand[] {
    return this.claudeCodeCommands.filter(cmd => cmd.category === category);
  }

  /**
   * Get all available Claude Code commands
   */
  getAllCommands(): ClaudeCodeCommand[] {
    return [...this.claudeCodeCommands];
  }

  /**
   * Check if Claude Code is available
   */
  isAvailable(): boolean {
    return this.isClaudeCodeAvailable;
  }

  /**
   * Get Claude Code extension information
   */
  getExtensionInfo(): { id: string; version: string; isActive: boolean } | null {
    if (!this.claudeCodeExtension) {
      return null;
    }

    return {
      id: this.claudeCodeExtension.id,
      version: this.claudeCodeExtension.packageJSON?.version || 'unknown',
      isActive: this.claudeCodeExtension.isActive
    };
  }

  /**
   * Check if a specific command is available
   */
  hasCommand(commandId: string): boolean {
    return this.claudeCodeCommands.some(cmd => cmd.id === commandId);
  }

  /**
   * Get command suggestions based on task type
   */
  getCommandSuggestions(taskType: 'analysis' | 'chat' | 'generation' | 'refactoring' | 'security'): ClaudeCodeCommand[] {
    return this.claudeCodeCommands.filter(cmd => cmd.category === taskType);
  }

  /**
   * Test Claude Code integration
   */
  async testIntegration(): Promise<{ success: boolean; error?: string; commandCount: number }> {
    try {
      if (!this.isClaudeCodeAvailable) {
        return {
          success: false,
          error: 'Claude Code extension not available',
          commandCount: 0
        };
      }

      // Try to execute a simple command if available
      const testCommands = this.claudeCodeCommands.filter(cmd => 
        cmd.id.includes('help') || cmd.id.includes('info') || cmd.id.includes('status')
      );

      if (testCommands.length > 0) {
        const result = await this.executeClaudeCommand(testCommands[0].id);
        return {
          success: result.success,
          error: result.error,
          commandCount: this.claudeCodeCommands.length
        };
      }

      return {
        success: true,
        commandCount: this.claudeCodeCommands.length
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        commandCount: this.claudeCodeCommands.length
      };
    }
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    this.logger.info('Disposing Claude Code Integration...');
    
    this.claudeCodeCommands = [];
    this.claudeCodeExtension = undefined;
    this.isClaudeCodeAvailable = false;
    
    this.logger.info('Claude Code Integration disposed');
  }
}

