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
exports.CommandManager = void 0;
const vscode = __importStar(require("vscode"));
const Logger_1 = require("../utils/Logger");
const EventEmitter_1 = require("../utils/EventEmitter");
const StatusBarManager_1 = require("./StatusBarManager");
/**
 * Command manager for VS Code commands
 */
class CommandManager {
    constructor(context, aiClientManager, coordinationEngine, contextManager, automationEngine, gpt5Tools) {
        this.context = context;
        this.aiClientManager = aiClientManager;
        this.coordinationEngine = coordinationEngine;
        this.contextManager = contextManager;
        this.automationEngine = automationEngine;
        this.gpt5Tools = gpt5Tools;
        this.logger = Logger_1.Logger.getInstance();
        this.eventEmitter = EventEmitter_1.EventEmitter.getInstance();
        this.commands = new Map();
        this.logger.info('CommandManager instance created');
    }
    /**
     * Register all commands
     */
    registerCommands() {
        this.logger.info('Registering VS Code commands...');
        // Core commands
        this.registerCommand('dualCode.activate', this.handleActivate.bind(this));
        this.registerCommand('dualCode.deactivate', this.handleDeactivate.bind(this));
        this.registerCommand('dualCode.showDashboard', this.handleShowDashboard.bind(this));
        this.registerCommand('dualCode.openChat', this.handleOpenChat.bind(this));
        // AI Mode commands
        this.registerCommand('dualCode.switchAIMode', this.handleSwitchAIMode.bind(this));
        this.registerCommand('dualCode.setAutoMode', () => this.handleSetAIMode(StatusBarManager_1.AIMode.AUTO));
        this.registerCommand('dualCode.setConsensusMode', () => this.handleSetAIMode(StatusBarManager_1.AIMode.CONSENSUS));
        this.registerCommand('dualCode.setParallelMode', () => this.handleSetAIMode(StatusBarManager_1.AIMode.PARALLEL));
        this.registerCommand('dualCode.setSequentialMode', () => this.handleSetAIMode(StatusBarManager_1.AIMode.SEQUENTIAL));
        this.registerCommand('dualCode.setGPT5Mode', () => this.handleSetAIMode(StatusBarManager_1.AIMode.GPT5_ONLY));
        this.registerCommand('dualCode.setClaudeMode', () => this.handleSetAIMode(StatusBarManager_1.AIMode.CLAUDE_ONLY));
        // Context commands
        this.registerCommand('dualCode.loadContext', this.handleLoadContext.bind(this));
        this.registerCommand('dualCode.refreshContext', this.handleRefreshContext.bind(this));
        this.registerCommand('dualCode.showContextStatus', this.handleShowContextStatus.bind(this));
        this.registerCommand('dualCode.clearContext', this.handleClearContext.bind(this));
        // Analysis commands
        this.registerCommand('dualCode.analyzeFile', this.handleAnalyzeFile.bind(this));
        this.registerCommand('dualCode.analyzeSelection', this.handleAnalyzeSelection.bind(this));
        this.registerCommand('dualCode.analyzeProject', this.handleAnalyzeProject.bind(this));
        this.registerCommand('dualCode.reviewCode', this.handleReviewCode.bind(this));
        // GPT-5 Tool commands
        this.registerCommand('dualCode.architecturalDesigner', () => this.handleRunTool('architectural-designer'));
        this.registerCommand('dualCode.systemPlanner', () => this.handleRunTool('system-planner'));
        this.registerCommand('dualCode.patternAnalyzer', () => this.handleRunTool('pattern-analyzer'));
        this.registerCommand('dualCode.scalabilityEngineer', () => this.handleRunTool('scalability-engineer'));
        this.registerCommand('dualCode.performanceOptimizer', () => this.handleRunTool('performance-optimizer'));
        this.registerCommand('dualCode.bottleneckDetector', () => this.handleRunTool('bottleneck-detector'));
        this.registerCommand('dualCode.resourceAnalyzer', () => this.handleRunTool('resource-analyzer'));
        this.registerCommand('dualCode.loadTester', () => this.handleRunTool('load-tester'));
        this.registerCommand('dualCode.solutionInnovator', () => this.handleRunTool('solution-innovator'));
        this.registerCommand('dualCode.technologyScout', () => this.handleRunTool('technology-scout'));
        this.registerCommand('dualCode.algorithmDesigner', () => this.handleRunTool('algorithm-designer'));
        this.registerCommand('dualCode.integrationSpecialist', () => this.handleRunTool('integration-specialist'));
        this.registerCommand('dualCode.deepDebugger', () => this.handleRunTool('deep-debugger'));
        this.registerCommand('dualCode.complexityAnalyzer', () => this.handleRunTool('complexity-analyzer'));
        this.registerCommand('dualCode.dependencyMapper', () => this.handleRunTool('dependency-mapper'));
        this.registerCommand('dualCode.securityScanner', () => this.handleRunTool('security-scanner'));
        this.registerCommand('dualCode.workflowAutomator', () => this.handleRunTool('workflow-automator'));
        this.registerCommand('dualCode.cicdEngineer', () => this.handleRunTool('cicd-engineer'));
        this.registerCommand('dualCode.deploymentOrchestrator', () => this.handleRunTool('deployment-orchestrator'));
        this.registerCommand('dualCode.testAutomator', () => this.handleRunTool('test-automator'));
        this.registerCommand('dualCode.techAdvisor', () => this.handleRunTool('tech-advisor'));
        this.registerCommand('dualCode.roadmapPlanner', () => this.handleRunTool('roadmap-planner'));
        this.registerCommand('dualCode.riskAssessor', () => this.handleRunTool('risk-assessor'));
        this.registerCommand('dualCode.decisionMaker', () => this.handleRunTool('decision-maker'));
        // Automation commands
        this.registerCommand('dualCode.startAutomation', this.handleStartAutomation.bind(this));
        this.registerCommand('dualCode.stopAutomation', this.handleStopAutomation.bind(this));
        this.registerCommand('dualCode.runTests', this.handleRunTests.bind(this));
        this.registerCommand('dualCode.buildProject', this.handleBuildProject.bind(this));
        this.registerCommand('dualCode.deployProject', this.handleDeployProject.bind(this));
        // Utility commands
        this.registerCommand('dualCode.openSettings', this.handleOpenSettings.bind(this));
        this.registerCommand('dualCode.showHelp', this.handleShowHelp.bind(this));
        this.registerCommand('dualCode.exportReport', this.handleExportReport.bind(this));
        this.registerCommand('dualCode.resetExtension', this.handleResetExtension.bind(this));
        this.logger.info(`Registered ${this.commands.size} commands`);
    }
    /**
     * Register a single command
     */
    registerCommand(command, callback) {
        const disposable = vscode.commands.registerCommand(command, callback);
        this.commands.set(command, disposable);
        this.context.subscriptions.push(disposable);
    }
    /**
     * Handle activate command
     */
    async handleActivate() {
        try {
            this.logger.info('Activating Dual Code extension...');
            // Show welcome message
            const action = await vscode.window.showInformationMessage('Welcome to Dual Code! Your AI development assistant is ready.', 'Open Dashboard', 'Start Chat', 'Load Context');
            switch (action) {
                case 'Open Dashboard':
                    await this.handleShowDashboard();
                    break;
                case 'Start Chat':
                    await this.handleOpenChat();
                    break;
                case 'Load Context':
                    await this.handleLoadContext();
                    break;
            }
            return { success: true, message: 'Extension activated successfully' };
        }
        catch (error) {
            this.logger.error('Failed to activate extension', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle deactivate command
     */
    async handleDeactivate() {
        try {
            this.logger.info('Deactivating Dual Code extension...');
            // Stop any running automation
            await this.automationEngine.stopAllWorkflows();
            vscode.window.showInformationMessage('Dual Code extension deactivated.');
            return { success: true, message: 'Extension deactivated successfully' };
        }
        catch (error) {
            this.logger.error('Failed to deactivate extension', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle show dashboard command
     */
    async handleShowDashboard() {
        try {
            await vscode.commands.executeCommand('dualCode.dashboardView.focus');
            return { success: true, message: 'Dashboard opened' };
        }
        catch (error) {
            this.logger.error('Failed to show dashboard', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle open chat command
     */
    async handleOpenChat() {
        try {
            await vscode.commands.executeCommand('dualCode.chatView.focus');
            return { success: true, message: 'Chat opened' };
        }
        catch (error) {
            this.logger.error('Failed to open chat', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle switch AI mode command
     */
    async handleSwitchAIMode() {
        try {
            const modes = [
                { label: '🔥 Auto Mode', description: 'Intelligent AI selection', value: StatusBarManager_1.AIMode.AUTO },
                { label: '🤝 Consensus Mode', description: 'All AIs collaborate', value: StatusBarManager_1.AIMode.CONSENSUS },
                { label: '🔀 Parallel Mode', description: 'Multiple AIs work simultaneously', value: StatusBarManager_1.AIMode.PARALLEL },
                { label: '➡️ Sequential Mode', description: 'AIs work in sequence', value: StatusBarManager_1.AIMode.SEQUENTIAL },
                { label: '🚀 GPT-5 Only', description: 'Use GPT-5 exclusively', value: StatusBarManager_1.AIMode.GPT5_ONLY },
                { label: '🛡️ Claude Only', description: 'Use Claude exclusively', value: StatusBarManager_1.AIMode.CLAUDE_ONLY }
            ];
            const selected = await vscode.window.showQuickPick(modes, {
                placeHolder: 'Select AI collaboration mode'
            });
            if (selected) {
                return await this.handleSetAIMode(selected.value);
            }
            return { success: false, message: 'No mode selected' };
        }
        catch (error) {
            this.logger.error('Failed to switch AI mode', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle set AI mode command
     */
    async handleSetAIMode(mode) {
        try {
            this.eventEmitter.emit('ai-mode-changed', mode);
            const modeLabels = {
                [StatusBarManager_1.AIMode.AUTO]: 'Auto',
                [StatusBarManager_1.AIMode.CONSENSUS]: 'Consensus',
                [StatusBarManager_1.AIMode.PARALLEL]: 'Parallel',
                [StatusBarManager_1.AIMode.SEQUENTIAL]: 'Sequential',
                [StatusBarManager_1.AIMode.GPT5_ONLY]: 'GPT-5 Only',
                [StatusBarManager_1.AIMode.CLAUDE_ONLY]: 'Claude Only'
            };
            vscode.window.showInformationMessage(`Switched to ${modeLabels[mode]} mode`);
            return { success: true, message: `AI mode set to ${modeLabels[mode]}` };
        }
        catch (error) {
            this.logger.error('Failed to set AI mode', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle load context command
     */
    async handleLoadContext() {
        try {
            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Loading project context...',
                cancellable: false
            }, async (progress) => {
                progress.report({ increment: 0 });
                await this.contextManager.initializeContext();
                progress.report({ increment: 100 });
            });
            vscode.window.showInformationMessage('Project context loaded successfully');
            return { success: true, message: 'Context loaded successfully' };
        }
        catch (error) {
            this.logger.error('Failed to load context', error);
            vscode.window.showErrorMessage('Failed to load project context');
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle refresh context command
     */
    async handleRefreshContext() {
        try {
            await this.contextManager.refreshContext();
            vscode.window.showInformationMessage('Project context refreshed');
            return { success: true, message: 'Context refreshed successfully' };
        }
        catch (error) {
            this.logger.error('Failed to refresh context', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle show context status command
     */
    async handleShowContextStatus() {
        try {
            const status = await this.contextManager.getContextSummary();
            const message = `Context Status:
- Loaded: ${status.loaded ? 'Yes' : 'No'}
- Chunks: ${status.chunksCount || 0}
- Total Tokens: ${status.totalTokens || 0}
- Last Updated: ${status.lastUpdated?.toLocaleString() || 'Never'}`;
            vscode.window.showInformationMessage(message);
            return { success: true, data: status };
        }
        catch (error) {
            this.logger.error('Failed to get context status', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle clear context command
     */
    async handleClearContext() {
        try {
            const confirm = await vscode.window.showWarningMessage('Are you sure you want to clear the project context?', 'Yes', 'No');
            if (confirm === 'Yes') {
                await this.contextManager.clearContext();
                vscode.window.showInformationMessage('Project context cleared');
                return { success: true, message: 'Context cleared successfully' };
            }
            return { success: false, message: 'Context clear cancelled' };
        }
        catch (error) {
            this.logger.error('Failed to clear context', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle analyze file command
     */
    async handleAnalyzeFile() {
        try {
            const activeEditor = vscode.window.activeTextEditor;
            if (!activeEditor) {
                vscode.window.showWarningMessage('No active file to analyze');
                return { success: false, message: 'No active file' };
            }
            const document = activeEditor.document;
            const content = document.getText();
            const result = await this.coordinationEngine.executeTask(`Analyze this ${document.languageId} file for code quality, potential issues, and improvements:\n\n${content}`, 'auto');
            // Show result in new document
            const analysisDoc = await vscode.workspace.openTextDocument({
                content: `# File Analysis: ${document.fileName}\n\n${result.result}`,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(analysisDoc);
            return { success: true, message: 'File analysis completed' };
        }
        catch (error) {
            this.logger.error('Failed to analyze file', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle analyze selection command
     */
    async handleAnalyzeSelection() {
        try {
            const activeEditor = vscode.window.activeTextEditor;
            if (!activeEditor) {
                vscode.window.showWarningMessage('No active editor');
                return { success: false, message: 'No active editor' };
            }
            const selection = activeEditor.selection;
            if (selection.isEmpty) {
                vscode.window.showWarningMessage('No code selected');
                return { success: false, message: 'No selection' };
            }
            const selectedText = activeEditor.document.getText(selection);
            const result = await this.coordinationEngine.executeTask(`Analyze this code selection for quality, potential issues, and improvements:\n\n${selectedText}`, 'auto');
            // Show result in output channel or new document
            const analysisDoc = await vscode.workspace.openTextDocument({
                content: `# Code Selection Analysis\n\n${result.result}`,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(analysisDoc, vscode.ViewColumn.Beside);
            return { success: true, message: 'Selection analysis completed' };
        }
        catch (error) {
            this.logger.error('Failed to analyze selection', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle analyze project command
     */
    async handleAnalyzeProject() {
        try {
            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Analyzing project...',
                cancellable: false
            }, async (progress) => {
                progress.report({ increment: 0 });
                // Trigger project analysis through automation engine
                await this.automationEngine.triggerWorkflow('manus-handoff');
                progress.report({ increment: 100 });
            });
            vscode.window.showInformationMessage('Project analysis completed');
            return { success: true, message: 'Project analysis completed' };
        }
        catch (error) {
            this.logger.error('Failed to analyze project', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle review code command
     */
    async handleReviewCode() {
        try {
            const activeEditor = vscode.window.activeTextEditor;
            if (!activeEditor) {
                vscode.window.showWarningMessage('No active file to review');
                return { success: false, message: 'No active file' };
            }
            const document = activeEditor.document;
            const content = document.getText();
            const result = await this.coordinationEngine.executeTask(`Perform a comprehensive code review of this ${document.languageId} file. Focus on:
        - Code quality and best practices
        - Security vulnerabilities
        - Performance optimizations
        - Maintainability improvements
        - Bug detection
        
        File content:
        ${content}`, 'consensus' // Use consensus mode for thorough review
            );
            // Show result in new document
            const reviewDoc = await vscode.workspace.openTextDocument({
                content: `# Code Review: ${document.fileName}\n\n${result.result}`,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(reviewDoc);
            return { success: true, message: 'Code review completed' };
        }
        catch (error) {
            this.logger.error('Failed to review code', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle run tool command
     */
    async handleRunTool(toolId) {
        try {
            const activeEditor = vscode.window.activeTextEditor;
            const context = activeEditor ? {
                fileName: activeEditor.document.fileName,
                language: activeEditor.document.languageId,
                content: activeEditor.document.getText(),
                selection: activeEditor.selection.isEmpty ? null : activeEditor.document.getText(activeEditor.selection)
            } : null;
            const result = await this.gpt5Tools.executeTool(toolId, { context });
            // Show result in new document
            const toolInfo = this.gpt5Tools.getToolInfo(toolId);
            const resultDoc = await vscode.workspace.openTextDocument({
                content: `# ${toolInfo?.name || toolId} Result\n\n${result}`,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(resultDoc);
            // Emit tool execution event
            this.eventEmitter.emit('tool-executed', {
                toolId,
                success: true,
                tokensUsed: 0,
                responseTime: 0 // TODO: Get actual response time
            });
            return { success: true, message: `${toolInfo?.name || toolId} executed successfully` };
        }
        catch (error) {
            this.logger.error(`Failed to run tool ${toolId}`, error);
            // Emit tool execution event
            this.eventEmitter.emit('tool-executed', {
                toolId,
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle start automation command
     */
    async handleStartAutomation() {
        try {
            await this.automationEngine.triggerWorkflow('continuous-validation');
            vscode.window.showInformationMessage('Automation started');
            return { success: true, message: 'Automation started successfully' };
        }
        catch (error) {
            this.logger.error('Failed to start automation', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle stop automation command
     */
    async handleStopAutomation() {
        try {
            await this.automationEngine.stopAllWorkflows();
            vscode.window.showInformationMessage('Automation stopped');
            return { success: true, message: 'Automation stopped successfully' };
        }
        catch (error) {
            this.logger.error('Failed to stop automation', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle run tests command
     */
    async handleRunTests() {
        try {
            const result = await this.automationEngine.runTests();
            if (result.success) {
                vscode.window.showInformationMessage('Tests completed successfully');
            }
            else {
                vscode.window.showWarningMessage('Some tests failed');
            }
            return result;
        }
        catch (error) {
            this.logger.error('Failed to run tests', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle build project command
     */
    async handleBuildProject() {
        try {
            const result = await this.automationEngine.buildProject();
            if (result.success) {
                vscode.window.showInformationMessage('Build completed successfully');
            }
            else {
                vscode.window.showErrorMessage('Build failed');
            }
            return result;
        }
        catch (error) {
            this.logger.error('Failed to build project', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle deploy project command
     */
    async handleDeployProject() {
        try {
            const confirm = await vscode.window.showWarningMessage('Are you sure you want to deploy the project?', 'Yes', 'No');
            if (confirm === 'Yes') {
                const result = await this.automationEngine.deployProject();
                if (result.success) {
                    vscode.window.showInformationMessage('Deployment completed successfully');
                }
                else {
                    vscode.window.showErrorMessage('Deployment failed');
                }
                return result;
            }
            return { success: false, message: 'Deployment cancelled' };
        }
        catch (error) {
            this.logger.error('Failed to deploy project', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle open settings command
     */
    async handleOpenSettings() {
        try {
            await vscode.commands.executeCommand('workbench.action.openSettings', 'dualCode');
            return { success: true, message: 'Settings opened' };
        }
        catch (error) {
            this.logger.error('Failed to open settings', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle show help command
     */
    async handleShowHelp() {
        try {
            const helpContent = `# Dual Code Help

## Getting Started
1. Load your project context: \`Ctrl+Shift+P\` → "Dual Code: Load Context"
2. Open the chat interface: \`Ctrl+Shift+P\` → "Dual Code: Open Chat"
3. Start using AI tools from the command palette

## AI Modes
- **Auto**: Intelligent AI selection for each task
- **Consensus**: All AIs collaborate for best results
- **Parallel**: Multiple AIs work simultaneously
- **Sequential**: AIs work in sequence
- **GPT-5 Only**: Use GPT-5 exclusively
- **Claude Only**: Use Claude exclusively

## Available Tools
- 🏗️ **Architectural Tools**: System design and planning
- ⚡ **Performance Tools**: Optimization and analysis
- 💡 **Innovation Tools**: Creative solutions and research
- 🔍 **Debugging Tools**: Issue detection and resolution
- 🤖 **Automation Tools**: Workflow and deployment automation
- 📊 **Strategic Tools**: Decision making and planning

## Keyboard Shortcuts
- \`Ctrl+Shift+D\`: Switch AI Mode
- \`Ctrl+Shift+Alt+D\`: Show Dashboard
- \`Ctrl+Shift+Q\`: Quality Check (Claude)
- \`Ctrl+Shift+P\`: Performance Optimization (GPT-5)

For more information, visit: https://aliennova.com/dual-code/docs`;
            const helpDoc = await vscode.workspace.openTextDocument({
                content: helpContent,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(helpDoc);
            return { success: true, message: 'Help opened' };
        }
        catch (error) {
            this.logger.error('Failed to show help', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle export report command
     */
    async handleExportReport() {
        try {
            // Generate comprehensive report
            const report = await this.generateReport();
            const reportDoc = await vscode.workspace.openTextDocument({
                content: report,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(reportDoc);
            return { success: true, message: 'Report exported' };
        }
        catch (error) {
            this.logger.error('Failed to export report', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Handle reset extension command
     */
    async handleResetExtension() {
        try {
            const confirm = await vscode.window.showWarningMessage('Are you sure you want to reset the Dual Code extension? This will clear all data and settings.', 'Yes', 'No');
            if (confirm === 'Yes') {
                // Clear context
                await this.contextManager.clearContext();
                // Stop automation
                await this.automationEngine.stopAllWorkflows();
                // Reset to default AI mode
                this.eventEmitter.emit('ai-mode-changed', StatusBarManager_1.AIMode.AUTO);
                vscode.window.showInformationMessage('Dual Code extension reset successfully');
                return { success: true, message: 'Extension reset successfully' };
            }
            return { success: false, message: 'Reset cancelled' };
        }
        catch (error) {
            this.logger.error('Failed to reset extension', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
    /**
     * Generate comprehensive report
     */
    async generateReport() {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        const contextSummary = await this.contextManager.getContextSummary();
        return `# Dual Code Report

Generated: ${new Date().toLocaleString()}

## Project Information
- **Name**: ${workspaceFolder?.name || 'Unknown'}
- **Path**: ${workspaceFolder?.uri.fsPath || 'Unknown'}
- **Files**: ${(await vscode.workspace.findFiles('**/*', '**/node_modules/**')).length}

## Context Status
- **Loaded**: ${contextSummary.loaded ? 'Yes' : 'No'}
- **Chunks**: ${contextSummary.chunksCount || 0}
- **Total Tokens**: ${contextSummary.totalTokens || 0}
- **Last Updated**: ${contextSummary.lastUpdated?.toLocaleString() || 'Never'}

## Available AI Tools
- 🏗️ **Architectural Tools**: 4 tools
- ⚡ **Performance Tools**: 4 tools
- 💡 **Innovation Tools**: 4 tools
- 🔍 **Debugging Tools**: 4 tools
- 🤖 **Automation Tools**: 4 tools
- 📊 **Strategic Tools**: 4 tools

**Total**: 24 specialized AI tools available

## Extension Status
- **Version**: 1.0.0
- **Status**: Active
- **AI Integration**: GPT-5 + Claude + GPT-5 Codex

---
*Generated by Dual Code Extension - AlienNova*`;
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing CommandManager...');
        // Dispose all registered commands
        for (const [command, disposable] of this.commands) {
            disposable.dispose();
        }
        this.commands.clear();
        this.logger.info('CommandManager disposed');
    }
}
exports.CommandManager = CommandManager;
//# sourceMappingURL=CommandManager.js.map