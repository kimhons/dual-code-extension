import * as vscode from 'vscode';
import { DualCodeExtension } from './core/DualCodeExtension';
import { Logger } from './utils/Logger';
import { ConfigurationManager } from './core/ConfigurationManager';
import { ErrorHandler } from './utils/ErrorHandler';

/**
 * Main extension activation function
 * Called when the extension is activated
 */
export async function activate(context: vscode.ExtensionContext): Promise<void> {
  const logger = Logger.getInstance();
  
  try {
    logger.info('Activating Dual Code extension...');
    
    // Initialize configuration manager
    const configManager = new ConfigurationManager();
    await configManager.initialize();
    
    // Initialize the main extension
    const dualCodeExtension = new DualCodeExtension(context, configManager);
    await dualCodeExtension.initialize();
    
    // Register the extension for cleanup
    context.subscriptions.push(dualCodeExtension);
    
    logger.info('Dual Code extension activated successfully');
    
    // Show welcome message on first activation
    if (configManager.isFirstActivation()) {
      await showWelcomeMessage();
      configManager.setFirstActivationComplete();
    }
    
  } catch (error) {
    const errorMessage = 'Failed to activate Dual Code extension';
    logger.error(errorMessage, error);
    ErrorHandler.handleError(error, errorMessage);
    
    // Show error to user
    await vscode.window.showErrorMessage(
      `${errorMessage}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Extension deactivation function
 * Called when the extension is deactivated
 */
export async function deactivate(): Promise<void> {
  const logger = Logger.getInstance();
  
  try {
    logger.info('Deactivating Dual Code extension...');
    
    // Cleanup will be handled by the disposable pattern
    // The DualCodeExtension dispose method will be called automatically
    
    logger.info('Dual Code extension deactivated successfully');
  } catch (error) {
    logger.error('Error during extension deactivation', error);
  }
}

/**
 * Show welcome message to new users
 */
async function showWelcomeMessage(): Promise<void> {
  const message = 'Welcome to Dual Code! The revolutionary three-AI development environment.';
  const actions = ['Get Started', 'View Documentation', 'Configure APIs'];
  
  const selection = await vscode.window.showInformationMessage(message, ...actions);
  
  switch (selection) {
    case 'Get Started':
      await vscode.commands.executeCommand('dualCode.showDashboard');
      break;
    case 'View Documentation':
      await vscode.env.openExternal(vscode.Uri.parse('https://github.com/kimhons/dual-code-extension#readme'));
      break;
    case 'Configure APIs':
      await vscode.commands.executeCommand('dualCode.settings');
      break;
  }
}

