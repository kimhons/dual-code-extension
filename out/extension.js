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
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const DualCodeExtension_1 = require("./core/DualCodeExtension");
const Logger_1 = require("./utils/Logger");
const ConfigurationManager_1 = require("./core/ConfigurationManager");
const ErrorHandler_1 = require("./utils/ErrorHandler");
/**
 * Main extension activation function
 * Called when the extension is activated
 */
async function activate(context) {
    const logger = Logger_1.Logger.getInstance();
    try {
        logger.info('Activating Dual Code extension...');
        // Initialize configuration manager
        const configManager = new ConfigurationManager_1.ConfigurationManager();
        await configManager.initialize();
        // Initialize the main extension
        const dualCodeExtension = new DualCodeExtension_1.DualCodeExtension(context, configManager);
        await dualCodeExtension.initialize();
        // Register the extension for cleanup
        context.subscriptions.push(dualCodeExtension);
        logger.info('Dual Code extension activated successfully');
        // Show welcome message on first activation
        if (configManager.isFirstActivation()) {
            await showWelcomeMessage();
            configManager.setFirstActivationComplete();
        }
    }
    catch (error) {
        const errorMessage = 'Failed to activate Dual Code extension';
        logger.error(errorMessage, error);
        ErrorHandler_1.ErrorHandler.handleError(error, errorMessage);
        // Show error to user
        await vscode.window.showErrorMessage(`${errorMessage}: ${error instanceof Error ? error.message : String(error)}`);
    }
}
exports.activate = activate;
/**
 * Extension deactivation function
 * Called when the extension is deactivated
 */
async function deactivate() {
    const logger = Logger_1.Logger.getInstance();
    try {
        logger.info('Deactivating Dual Code extension...');
        // Cleanup will be handled by the disposable pattern
        // The DualCodeExtension dispose method will be called automatically
        logger.info('Dual Code extension deactivated successfully');
    }
    catch (error) {
        logger.error('Error during extension deactivation', error);
    }
}
exports.deactivate = deactivate;
/**
 * Show welcome message to new users
 */
async function showWelcomeMessage() {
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
//# sourceMappingURL=extension.js.map