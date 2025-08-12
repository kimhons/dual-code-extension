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
exports.DashboardWebviewProvider = void 0;
const vscode = __importStar(require("vscode"));
const Logger_1 = require("../utils/Logger");
const EventEmitter_1 = require("../utils/EventEmitter");
const StatusBarManager_1 = require("./StatusBarManager");
/**
 * Dashboard webview provider for VS Code
 */
class DashboardWebviewProvider {
    constructor(extensionUri, aiClientManager, contextManager, automationEngine, gpt5Tools) {
        this.extensionUri = extensionUri;
        this.aiClientManager = aiClientManager;
        this.contextManager = contextManager;
        this.automationEngine = automationEngine;
        this.gpt5Tools = gpt5Tools;
        this.logger = Logger_1.Logger.getInstance();
        this.eventEmitter = EventEmitter_1.EventEmitter.getInstance();
        this.toolStats = new Map();
        this.logger.info('DashboardWebviewProvider instance created');
        this.dashboardData = this.initializeDashboardData();
        this.setupEventListeners();
    }
    /**
     * Initialize dashboard data
     */
    initializeDashboardData() {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        return {
            project: {
                name: workspaceFolder?.name || 'No Project',
                type: 'unknown',
                framework: 'unknown',
                language: 'unknown',
                filesCount: 0,
                linesOfCode: 0,
                lastAnalyzed: null
            },
            context: {
                loaded: false,
                chunksCount: 0,
                totalTokens: 0,
                lastUpdated: null
            },
            automation: {
                running: false,
                lastRun: null,
                successRate: 0,
                totalRuns: 0
            },
            tools: {
                available: 24,
                recentlyUsed: []
            },
            ai: {
                currentMode: StatusBarManager_1.AIMode.AUTO,
                tokensUsed: 0,
                requestsToday: 0,
                averageResponseTime: 0
            }
        };
    }
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Listen for project analysis completion
        this.eventEmitter.on('project-analyzed', (analysis) => {
            this.updateProjectData(analysis);
        });
        // Listen for context changes
        this.eventEmitter.on('context-loaded', () => {
            this.updateContextData();
        });
        // Listen for automation events
        this.eventEmitter.on('automation-started', () => {
            this.dashboardData.automation.running = true;
            this.refreshDashboard();
        });
        this.eventEmitter.on('automation-completed', () => {
            this.dashboardData.automation.running = false;
            this.dashboardData.automation.lastRun = new Date();
            this.dashboardData.automation.totalRuns++;
            this.refreshDashboard();
        });
        // Listen for tool usage
        this.eventEmitter.on('tool-executed', (toolData) => {
            this.updateToolStats(toolData);
        });
        // Listen for AI mode changes
        this.eventEmitter.on('ai-mode-changed', (mode) => {
            this.dashboardData.ai.currentMode = mode;
            this.refreshDashboard();
        });
        this.logger.debug('Event listeners setup completed');
    }
    /**
     * Resolve webview view
     */
    resolveWebviewView(webviewView, context, token) {
        this.webviewView = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.extensionUri]
        };
        webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);
        // Handle messages from webview
        webviewView.webview.onDidReceiveMessage(async (message) => {
            await this.handleWebviewMessage(message);
        }, undefined);
        // Initialize dashboard
        this.initializeDashboard();
        this.logger.info('Dashboard webview resolved');
    }
    /**
     * Initialize dashboard
     */
    async initializeDashboard() {
        try {
            // Load current project data
            await this.loadProjectData();
            // Load context data
            await this.loadContextData();
            // Load automation data
            await this.loadAutomationData();
            // Load tool statistics
            await this.loadToolStats();
            // Send initial data to webview
            this.refreshDashboard();
        }
        catch (error) {
            this.logger.error('Error initializing dashboard', error);
        }
    }
    /**
     * Handle messages from webview
     */
    async handleWebviewMessage(message) {
        try {
            switch (message.type) {
                case 'refreshDashboard':
                    await this.initializeDashboard();
                    break;
                case 'analyzeProject':
                    await this.handleAnalyzeProject();
                    break;
                case 'loadContext':
                    await this.handleLoadContext();
                    break;
                case 'startAutomation':
                    await this.handleStartAutomation();
                    break;
                case 'stopAutomation':
                    await this.handleStopAutomation();
                    break;
                case 'runTool':
                    await this.handleRunTool(message.toolId, message.params);
                    break;
                case 'changeAIMode':
                    await this.handleChangeAIMode(message.mode);
                    break;
                case 'viewToolDetails':
                    await this.handleViewToolDetails(message.toolId);
                    break;
                case 'exportReport':
                    await this.handleExportReport();
                    break;
                case 'openSettings':
                    await this.handleOpenSettings();
                    break;
                default:
                    this.logger.warn('Unknown webview message type', { type: message.type });
            }
        }
        catch (error) {
            this.logger.error('Error handling webview message', error);
            this.postMessage({
                type: 'error',
                message: 'An error occurred while processing your request'
            });
        }
    }
    /**
     * Handle analyze project
     */
    async handleAnalyzeProject() {
        this.postMessage({
            type: 'operationStarted',
            operation: 'Analyzing project...'
        });
        try {
            // Trigger project analysis through automation engine
            await this.automationEngine.triggerWorkflow('manus-handoff');
            this.postMessage({
                type: 'operationCompleted',
                operation: 'Project analysis completed'
            });
        }
        catch (error) {
            this.logger.error('Project analysis failed', error);
            this.postMessage({
                type: 'operationFailed',
                operation: 'Project analysis failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    /**
     * Handle load context
     */
    async handleLoadContext() {
        this.postMessage({
            type: 'operationStarted',
            operation: 'Loading project context...'
        });
        try {
            await this.contextManager.initializeContext();
            this.postMessage({
                type: 'operationCompleted',
                operation: 'Context loaded successfully'
            });
        }
        catch (error) {
            this.logger.error('Context loading failed', error);
            this.postMessage({
                type: 'operationFailed',
                operation: 'Context loading failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    /**
     * Handle start automation
     */
    async handleStartAutomation() {
        try {
            await this.automationEngine.triggerWorkflow('continuous-validation');
            this.postMessage({
                type: 'operationCompleted',
                operation: 'Automation started'
            });
        }
        catch (error) {
            this.logger.error('Failed to start automation', error);
            this.postMessage({
                type: 'operationFailed',
                operation: 'Failed to start automation',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    /**
     * Handle stop automation
     */
    async handleStopAutomation() {
        try {
            // TODO: Implement automation stopping
            this.dashboardData.automation.running = false;
            this.refreshDashboard();
            this.postMessage({
                type: 'operationCompleted',
                operation: 'Automation stopped'
            });
        }
        catch (error) {
            this.logger.error('Failed to stop automation', error);
        }
    }
    /**
     * Handle run tool
     */
    async handleRunTool(toolId, params) {
        this.postMessage({
            type: 'operationStarted',
            operation: `Running ${toolId}...`
        });
        try {
            const result = await this.gpt5Tools.executeTool(toolId, params);
            this.postMessage({
                type: 'toolResult',
                toolId,
                result
            });
        }
        catch (error) {
            this.logger.error('Tool execution failed', error);
            this.postMessage({
                type: 'operationFailed',
                operation: `${toolId} execution failed`,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    /**
     * Handle change AI mode
     */
    async handleChangeAIMode(mode) {
        this.eventEmitter.emit('ai-mode-changed', mode);
        this.postMessage({
            type: 'operationCompleted',
            operation: `Switched to ${mode} mode`
        });
    }
    /**
     * Handle view tool details
     */
    async handleViewToolDetails(toolId) {
        const toolInfo = this.gpt5Tools.getToolInfo(toolId);
        const stats = this.toolStats.get(toolId);
        this.postMessage({
            type: 'toolDetails',
            toolId,
            info: toolInfo,
            stats
        });
    }
    /**
     * Handle export report
     */
    async handleExportReport() {
        try {
            const report = this.generateDashboardReport();
            const document = await vscode.workspace.openTextDocument({
                content: report,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(document);
            this.postMessage({
                type: 'operationCompleted',
                operation: 'Report exported'
            });
        }
        catch (error) {
            this.logger.error('Failed to export report', error);
        }
    }
    /**
     * Handle open settings
     */
    async handleOpenSettings() {
        await vscode.commands.executeCommand('workbench.action.openSettings', 'dualCode');
    }
    /**
     * Load project data
     */
    async loadProjectData() {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder)
                return;
            // Get basic project info
            this.dashboardData.project.name = workspaceFolder.name;
            // Count files and lines of code
            const files = await vscode.workspace.findFiles('**/*', '**/node_modules/**');
            this.dashboardData.project.filesCount = files.length;
            // TODO: Count lines of code
            this.dashboardData.project.linesOfCode = 0;
        }
        catch (error) {
            this.logger.error('Error loading project data', error);
        }
    }
    /**
     * Load context data
     */
    async loadContextData() {
        try {
            const contextSummary = await this.contextManager.getContextSummary();
            this.dashboardData.context = {
                loaded: contextSummary.loaded,
                chunksCount: contextSummary.chunksCount || 0,
                totalTokens: contextSummary.totalTokens || 0,
                lastUpdated: contextSummary.lastUpdated || null
            };
        }
        catch (error) {
            this.logger.error('Error loading context data', error);
        }
    }
    /**
     * Load automation data
     */
    async loadAutomationData() {
        try {
            // TODO: Get automation statistics from automation engine
            // For now, use default values
        }
        catch (error) {
            this.logger.error('Error loading automation data', error);
        }
    }
    /**
     * Load tool statistics
     */
    async loadToolStats() {
        try {
            // TODO: Load tool usage statistics from storage
            // For now, initialize with default values
            const tools = this.gpt5Tools.getAllTools();
            for (const tool of tools) {
                this.toolStats.set(tool.id, {
                    toolId: tool.id,
                    name: tool.name,
                    category: tool.category,
                    usageCount: 0,
                    successCount: 0,
                    averageResponseTime: 0,
                    lastUsed: null,
                    tokensUsed: 0
                });
            }
        }
        catch (error) {
            this.logger.error('Error loading tool stats', error);
        }
    }
    /**
     * Update project data
     */
    updateProjectData(analysis) {
        this.dashboardData.project = {
            ...this.dashboardData.project,
            type: analysis.projectType || 'unknown',
            framework: analysis.framework || 'unknown',
            language: analysis.language || 'unknown',
            lastAnalyzed: new Date()
        };
        this.refreshDashboard();
    }
    /**
     * Update context data
     */
    updateContextData() {
        this.dashboardData.context.loaded = true;
        this.dashboardData.context.lastUpdated = new Date();
        this.refreshDashboard();
    }
    /**
     * Update tool statistics
     */
    updateToolStats(toolData) {
        const stats = this.toolStats.get(toolData.toolId);
        if (stats) {
            stats.usageCount++;
            stats.lastUsed = new Date();
            stats.tokensUsed += toolData.tokensUsed || 0;
            if (toolData.success) {
                stats.successCount++;
            }
            if (toolData.responseTime) {
                stats.averageResponseTime =
                    (stats.averageResponseTime * (stats.usageCount - 1) + toolData.responseTime) / stats.usageCount;
            }
        }
        this.updateRecentlyUsedTools();
        this.refreshDashboard();
    }
    /**
     * Update recently used tools
     */
    updateRecentlyUsedTools() {
        const recentTools = Array.from(this.toolStats.values())
            .filter(stats => stats.lastUsed)
            .sort((a, b) => (b.lastUsed?.getTime() || 0) - (a.lastUsed?.getTime() || 0))
            .slice(0, 5)
            .map(stats => ({
            name: stats.name,
            category: stats.category,
            lastUsed: stats.lastUsed,
            successRate: stats.usageCount > 0 ? stats.successCount / stats.usageCount : 0
        }));
        this.dashboardData.tools.recentlyUsed = recentTools;
    }
    /**
     * Refresh dashboard
     */
    refreshDashboard() {
        this.postMessage({
            type: 'dashboardData',
            data: this.dashboardData
        });
    }
    /**
     * Post message to webview
     */
    postMessage(message) {
        if (this.webviewView) {
            this.webviewView.webview.postMessage(message);
        }
    }
    /**
     * Generate dashboard report
     */
    generateDashboardReport() {
        const { project, context, automation, tools, ai } = this.dashboardData;
        return `# Dual Code Dashboard Report

Generated: ${new Date().toLocaleString()}

## Project Overview
- **Name**: ${project.name}
- **Type**: ${project.type}
- **Framework**: ${project.framework}
- **Language**: ${project.language}
- **Files**: ${project.filesCount}
- **Lines of Code**: ${project.linesOfCode}
- **Last Analyzed**: ${project.lastAnalyzed?.toLocaleString() || 'Never'}

## Context Status
- **Loaded**: ${context.loaded ? 'Yes' : 'No'}
- **Chunks**: ${context.chunksCount}
- **Total Tokens**: ${context.totalTokens}
- **Last Updated**: ${context.lastUpdated?.toLocaleString() || 'Never'}

## Automation
- **Status**: ${automation.running ? 'Running' : 'Idle'}
- **Last Run**: ${automation.lastRun?.toLocaleString() || 'Never'}
- **Success Rate**: ${(automation.successRate * 100).toFixed(1)}%
- **Total Runs**: ${automation.totalRuns}

## AI Tools
- **Available Tools**: ${tools.available}
- **Recently Used**: ${tools.recentlyUsed.length}

### Recent Tool Usage
${tools.recentlyUsed.map(tool => `- **${tool.name}** (${tool.category}) - ${tool.lastUsed.toLocaleString()} - ${(tool.successRate * 100).toFixed(1)}% success`).join('\n')}

## AI Usage
- **Current Mode**: ${ai.currentMode}
- **Tokens Used**: ${ai.tokensUsed}
- **Requests Today**: ${ai.requestsToday}
- **Average Response Time**: ${ai.averageResponseTime}ms

---
*Generated by Dual Code Extension*`;
    }
    /**
     * Get HTML for webview
     */
    getHtmlForWebview(webview) {
        // Get resource URIs
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'media', 'dashboard.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'media', 'dashboard.css'));
        // Use a nonce to whitelist which scripts can be run
        const nonce = this.getNonce();
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
    <link href="${styleUri}" rel="stylesheet">
    <title>Dual Code Dashboard</title>
</head>
<body>
    <div class="dashboard-container">
        <!-- Header -->
        <div class="dashboard-header">
            <h2>Dual Code Dashboard</h2>
            <div class="header-actions">
                <button id="refreshBtn" class="icon-btn" title="Refresh Dashboard">
                    <span class="codicon codicon-refresh"></span>
                </button>
                <button id="settingsBtn" class="icon-btn" title="Settings">
                    <span class="codicon codicon-settings-gear"></span>
                </button>
                <button id="exportBtn" class="icon-btn" title="Export Report">
                    <span class="codicon codicon-export"></span>
                </button>
            </div>
        </div>

        <!-- Status Cards -->
        <div class="status-cards">
            <div class="status-card project-card">
                <div class="card-header">
                    <span class="codicon codicon-folder"></span>
                    <h3>Project</h3>
                </div>
                <div class="card-content">
                    <div class="stat">
                        <span class="stat-label">Name:</span>
                        <span class="stat-value" id="projectName">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Type:</span>
                        <span class="stat-value" id="projectType">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Framework:</span>
                        <span class="stat-value" id="projectFramework">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Files:</span>
                        <span class="stat-value" id="projectFiles">-</span>
                    </div>
                </div>
                <div class="card-actions">
                    <button id="analyzeProjectBtn" class="action-btn">
                        <span class="codicon codicon-search"></span>
                        Analyze Project
                    </button>
                </div>
            </div>

            <div class="status-card context-card">
                <div class="card-header">
                    <span class="codicon codicon-database"></span>
                    <h3>Context</h3>
                </div>
                <div class="card-content">
                    <div class="stat">
                        <span class="stat-label">Status:</span>
                        <span class="stat-value" id="contextStatus">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Chunks:</span>
                        <span class="stat-value" id="contextChunks">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Tokens:</span>
                        <span class="stat-value" id="contextTokens">-</span>
                    </div>
                </div>
                <div class="card-actions">
                    <button id="loadContextBtn" class="action-btn">
                        <span class="codicon codicon-cloud-download"></span>
                        Load Context
                    </button>
                </div>
            </div>

            <div class="status-card automation-card">
                <div class="card-header">
                    <span class="codicon codicon-gear"></span>
                    <h3>Automation</h3>
                </div>
                <div class="card-content">
                    <div class="stat">
                        <span class="stat-label">Status:</span>
                        <span class="stat-value" id="automationStatus">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Success Rate:</span>
                        <span class="stat-value" id="automationSuccess">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Total Runs:</span>
                        <span class="stat-value" id="automationRuns">-</span>
                    </div>
                </div>
                <div class="card-actions">
                    <button id="startAutomationBtn" class="action-btn">
                        <span class="codicon codicon-play"></span>
                        Start Automation
                    </button>
                    <button id="stopAutomationBtn" class="action-btn" style="display: none;">
                        <span class="codicon codicon-stop"></span>
                        Stop Automation
                    </button>
                </div>
            </div>

            <div class="status-card ai-card">
                <div class="card-header">
                    <span class="codicon codicon-robot"></span>
                    <h3>AI Status</h3>
                </div>
                <div class="card-content">
                    <div class="stat">
                        <span class="stat-label">Mode:</span>
                        <span class="stat-value" id="aiMode">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Requests:</span>
                        <span class="stat-value" id="aiRequests">-</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Avg Response:</span>
                        <span class="stat-value" id="aiResponseTime">-</span>
                    </div>
                </div>
                <div class="card-actions">
                    <select id="aiModeSelect" class="mode-select">
                        <option value="auto">Auto</option>
                        <option value="consensus">Consensus</option>
                        <option value="parallel">Parallel</option>
                        <option value="sequential">Sequential</option>
                        <option value="gpt5-only">GPT-5 Only</option>
                        <option value="claude-only">Claude Only</option>
                    </select>
                </div>
            </div>
        </div>

        <!-- Tools Section -->
        <div class="tools-section">
            <div class="section-header">
                <h3>AI Tools</h3>
                <span class="tools-count" id="toolsCount">24 available</span>
            </div>
            
            <div class="tools-grid">
                <!-- Architectural Tools -->
                <div class="tool-category">
                    <h4>🏗️ Architectural Tools</h4>
                    <div class="tool-list">
                        <button class="tool-btn" data-tool="architectural-designer">
                            <span class="tool-name">Architectural Designer</span>
                            <span class="tool-desc">System architecture design</span>
                        </button>
                        <button class="tool-btn" data-tool="system-planner">
                            <span class="tool-name">System Planner</span>
                            <span class="tool-desc">Comprehensive planning</span>
                        </button>
                        <button class="tool-btn" data-tool="pattern-analyzer">
                            <span class="tool-name">Pattern Analyzer</span>
                            <span class="tool-desc">Design pattern analysis</span>
                        </button>
                        <button class="tool-btn" data-tool="scalability-engineer">
                            <span class="tool-name">Scalability Engineer</span>
                            <span class="tool-desc">Scalability optimization</span>
                        </button>
                    </div>
                </div>

                <!-- Performance Tools -->
                <div class="tool-category">
                    <h4>⚡ Performance Tools</h4>
                    <div class="tool-list">
                        <button class="tool-btn" data-tool="performance-optimizer">
                            <span class="tool-name">Performance Optimizer</span>
                            <span class="tool-desc">Code optimization</span>
                        </button>
                        <button class="tool-btn" data-tool="bottleneck-detector">
                            <span class="tool-name">Bottleneck Detector</span>
                            <span class="tool-desc">Performance analysis</span>
                        </button>
                        <button class="tool-btn" data-tool="resource-analyzer">
                            <span class="tool-name">Resource Analyzer</span>
                            <span class="tool-desc">Resource optimization</span>
                        </button>
                        <button class="tool-btn" data-tool="load-tester">
                            <span class="tool-name">Load Tester</span>
                            <span class="tool-desc">Load testing strategy</span>
                        </button>
                    </div>
                </div>

                <!-- Innovation Tools -->
                <div class="tool-category">
                    <h4>💡 Innovation Tools</h4>
                    <div class="tool-list">
                        <button class="tool-btn" data-tool="solution-innovator">
                            <span class="tool-name">Solution Innovator</span>
                            <span class="tool-desc">Creative solutions</span>
                        </button>
                        <button class="tool-btn" data-tool="technology-scout">
                            <span class="tool-name">Technology Scout</span>
                            <span class="tool-desc">Technology research</span>
                        </button>
                        <button class="tool-btn" data-tool="algorithm-designer">
                            <span class="tool-name">Algorithm Designer</span>
                            <span class="tool-desc">Custom algorithms</span>
                        </button>
                        <button class="tool-btn" data-tool="integration-specialist">
                            <span class="tool-name">Integration Specialist</span>
                            <span class="tool-desc">System integration</span>
                        </button>
                    </div>
                </div>

                <!-- More tool categories... -->
            </div>
        </div>

        <!-- Recent Activity -->
        <div class="recent-activity">
            <h3>Recent Tool Usage</h3>
            <div class="activity-list" id="recentActivity">
                <div class="no-activity">No recent tool usage</div>
            </div>
        </div>

        <!-- Loading Overlay -->
        <div class="loading-overlay" id="loadingOverlay" style="display: none;">
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <div class="loading-text" id="loadingText">Loading...</div>
            </div>
        </div>
    </div>

    <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
    }
    /**
     * Generate nonce for CSP
     */
    getNonce() {
        let text = '';
        const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        for (let i = 0; i < 32; i++) {
            text += possible.charAt(Math.floor(Math.random() * possible.length));
        }
        return text;
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing DashboardWebviewProvider...');
        this.toolStats.clear();
        this.logger.info('DashboardWebviewProvider disposed');
    }
}
exports.DashboardWebviewProvider = DashboardWebviewProvider;
DashboardWebviewProvider.viewType = 'dualCode.dashboardView';
//# sourceMappingURL=DashboardWebviewProvider.js.map