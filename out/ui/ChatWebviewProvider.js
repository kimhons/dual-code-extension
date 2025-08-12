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
exports.ChatWebviewProvider = void 0;
const vscode = __importStar(require("vscode"));
const Logger_1 = require("../utils/Logger");
const EventEmitter_1 = require("../utils/EventEmitter");
const StatusBarManager_1 = require("./StatusBarManager");
/**
 * Chat webview provider for VS Code
 */
class ChatWebviewProvider {
    constructor(extensionUri, aiClientManager, coordinationEngine, contextManager) {
        this.extensionUri = extensionUri;
        this.aiClientManager = aiClientManager;
        this.coordinationEngine = coordinationEngine;
        this.contextManager = contextManager;
        this.logger = Logger_1.Logger.getInstance();
        this.eventEmitter = EventEmitter_1.EventEmitter.getInstance();
        this.sessions = new Map();
        this.logger.info('ChatWebviewProvider instance created');
        this.setupEventListeners();
    }
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Listen for AI mode changes
        this.eventEmitter.on('ai-mode-selected', (mode) => {
            if (this.currentSession) {
                this.currentSession.mode = mode;
                this.postMessage({
                    type: 'aiModeChanged',
                    mode
                });
            }
        });
        // Listen for context changes
        this.eventEmitter.on('context-loaded', () => {
            this.postMessage({
                type: 'contextStatusChanged',
                loaded: true
            });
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
        // Initialize with current session or create new one
        this.initializeChat();
        this.logger.info('Chat webview resolved');
    }
    /**
     * Initialize chat interface
     */
    initializeChat() {
        if (!this.currentSession) {
            this.createNewSession();
        }
        this.postMessage({
            type: 'initialize',
            session: this.currentSession,
            availableModes: Object.values(StatusBarManager_1.AIMode)
        });
    }
    /**
     * Create new chat session
     */
    createNewSession() {
        const sessionId = this.generateSessionId();
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        this.currentSession = {
            id: sessionId,
            name: `Chat ${new Date().toLocaleTimeString()}`,
            messages: [],
            createdAt: new Date(),
            lastActivity: new Date(),
            mode: StatusBarManager_1.AIMode.AUTO,
            projectPath: workspaceFolder?.uri.fsPath
        };
        this.sessions.set(sessionId, this.currentSession);
        // Add welcome message
        this.addSystemMessage('Welcome to Dual Code! I\'m your AI development assistant with access to GPT-5 and Claude. ' +
            'I can help with code analysis, architecture design, debugging, testing, and more. ' +
            'How can I assist you today?');
        this.logger.debug('New chat session created', { sessionId });
    }
    /**
     * Handle messages from webview
     */
    async handleWebviewMessage(message) {
        try {
            switch (message.type) {
                case 'sendMessage':
                    await this.handleUserMessage(message.content, message.mode);
                    break;
                case 'changeMode':
                    await this.handleModeChange(message.mode);
                    break;
                case 'clearChat':
                    await this.handleClearChat();
                    break;
                case 'newSession':
                    await this.handleNewSession();
                    break;
                case 'loadSession':
                    await this.handleLoadSession(message.sessionId);
                    break;
                case 'deleteSession':
                    await this.handleDeleteSession(message.sessionId);
                    break;
                case 'exportChat':
                    await this.handleExportChat();
                    break;
                case 'requestContext':
                    await this.handleContextRequest();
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
     * Handle user message
     */
    async handleUserMessage(content, mode) {
        if (!this.currentSession) {
            this.createNewSession();
        }
        const userMessage = {
            id: this.generateMessageId(),
            role: 'user',
            content,
            timestamp: new Date(),
            mode: mode || this.currentSession.mode
        };
        this.addMessage(userMessage);
        // Show typing indicator
        this.postMessage({
            type: 'typingStart',
            aiModel: this.getAIModelLabel(userMessage.mode)
        });
        try {
            // Get relevant context
            const context = await this.contextManager.getRelevantContext(content, 4000);
            // Generate AI response
            const response = await this.generateAIResponse(content, userMessage.mode, context);
            this.addMessage(response);
            this.currentSession.lastActivity = new Date();
        }
        catch (error) {
            this.logger.error('Error generating AI response', error);
            const errorMessage = {
                id: this.generateMessageId(),
                role: 'assistant',
                content: 'I apologize, but I encountered an error while processing your request. Please try again.',
                timestamp: new Date(),
                aiModel: 'error'
            };
            this.addMessage(errorMessage);
        }
        finally {
            // Hide typing indicator
            this.postMessage({
                type: 'typingStop'
            });
        }
    }
    /**
     * Generate AI response
     */
    async generateAIResponse(userMessage, mode, context) {
        const startTime = Date.now();
        let response;
        let aiModel;
        let tokensUsed = 0;
        let confidence = 0;
        switch (mode) {
            case StatusBarManager_1.AIMode.AUTO:
                const autoResult = await this.coordinationEngine.executeTask(userMessage, 'auto', { context });
                response = autoResult.result;
                aiModel = autoResult.primaryAI;
                tokensUsed = autoResult.tokensUsed || 0;
                confidence = autoResult.confidence || 0;
                break;
            case StatusBarManager_1.AIMode.CONSENSUS:
                const consensusResult = await this.coordinationEngine.executeTask(userMessage, 'consensus', { context });
                response = consensusResult.result;
                aiModel = 'Consensus (All AIs)';
                tokensUsed = consensusResult.tokensUsed || 0;
                confidence = consensusResult.confidence || 0;
                break;
            case StatusBarManager_1.AIMode.PARALLEL:
                const parallelResult = await this.coordinationEngine.executeTask(userMessage, 'parallel', { context });
                response = parallelResult.result;
                aiModel = 'Parallel (Multiple AIs)';
                tokensUsed = parallelResult.tokensUsed || 0;
                confidence = parallelResult.confidence || 0;
                break;
            case StatusBarManager_1.AIMode.SEQUENTIAL:
                const sequentialResult = await this.coordinationEngine.executeTask(userMessage, 'sequential', { context });
                response = sequentialResult.result;
                aiModel = 'Sequential (Multiple AIs)';
                tokensUsed = sequentialResult.tokensUsed || 0;
                confidence = sequentialResult.confidence || 0;
                break;
            case StatusBarManager_1.AIMode.GPT5_ONLY:
                const gptResponse = await this.aiClientManager.requestGPT([
                    { role: 'system', content: this.getSystemPrompt(context) },
                    { role: 'user', content: userMessage }
                ]);
                response = gptResponse.content;
                aiModel = 'GPT-5';
                tokensUsed = gptResponse.usage?.total_tokens || 0;
                confidence = 0.85; // Default confidence for single AI
                break;
            case StatusBarManager_1.AIMode.CLAUDE_ONLY:
                const claudeResponse = await this.aiClientManager.requestClaude([
                    { role: 'user', content: `${this.getSystemPrompt(context)}\n\n${userMessage}` }
                ]);
                response = claudeResponse.content;
                aiModel = 'Claude';
                tokensUsed = claudeResponse.usage?.total_tokens || 0;
                confidence = 0.85; // Default confidence for single AI
                break;
            default:
                throw new Error(`Unsupported AI mode: ${mode}`);
        }
        const responseTime = Date.now() - startTime;
        return {
            id: this.generateMessageId(),
            role: 'assistant',
            content: response,
            timestamp: new Date(),
            aiModel,
            mode,
            metadata: {
                tokensUsed,
                responseTime,
                confidence,
                context: context.slice(0, 3) // Include first 3 context items
            }
        };
    }
    /**
     * Get system prompt with context
     */
    getSystemPrompt(context) {
        let prompt = `You are Dual Code, an advanced AI development assistant with access to the user's codebase. 
You can help with code analysis, architecture design, debugging, testing, refactoring, and more.

Be helpful, accurate, and provide actionable advice. When suggesting code changes, explain the reasoning.`;
        if (context.length > 0) {
            prompt += `\n\nRelevant project context:\n${context.join('\n\n')}`;
        }
        return prompt;
    }
    /**
     * Handle mode change
     */
    async handleModeChange(mode) {
        if (this.currentSession) {
            this.currentSession.mode = mode;
            this.eventEmitter.emit('ai-mode-changed', mode);
            this.postMessage({
                type: 'modeChanged',
                mode,
                message: `Switched to ${this.getAIModelLabel(mode)} mode`
            });
        }
    }
    /**
     * Handle clear chat
     */
    async handleClearChat() {
        if (this.currentSession) {
            this.currentSession.messages = [];
            this.addSystemMessage('Chat cleared. How can I help you?');
        }
    }
    /**
     * Handle new session
     */
    async handleNewSession() {
        this.createNewSession();
        this.postMessage({
            type: 'sessionChanged',
            session: this.currentSession
        });
    }
    /**
     * Handle load session
     */
    async handleLoadSession(sessionId) {
        const session = this.sessions.get(sessionId);
        if (session) {
            this.currentSession = session;
            this.postMessage({
                type: 'sessionChanged',
                session: this.currentSession
            });
        }
    }
    /**
     * Handle delete session
     */
    async handleDeleteSession(sessionId) {
        this.sessions.delete(sessionId);
        if (this.currentSession?.id === sessionId) {
            this.createNewSession();
            this.postMessage({
                type: 'sessionChanged',
                session: this.currentSession
            });
        }
        this.postMessage({
            type: 'sessionDeleted',
            sessionId
        });
    }
    /**
     * Handle export chat
     */
    async handleExportChat() {
        if (!this.currentSession)
            return;
        const content = this.currentSession.messages
            .map(msg => `**${msg.role.toUpperCase()}** (${msg.timestamp.toLocaleString()})${msg.aiModel ? ` [${msg.aiModel}]` : ''}\n${msg.content}\n`)
            .join('\n---\n\n');
        const document = await vscode.workspace.openTextDocument({
            content,
            language: 'markdown'
        });
        await vscode.window.showTextDocument(document);
    }
    /**
     * Handle context request
     */
    async handleContextRequest() {
        try {
            const contextInfo = await this.contextManager.getContextSummary();
            this.postMessage({
                type: 'contextInfo',
                context: contextInfo
            });
        }
        catch (error) {
            this.logger.error('Error getting context info', error);
            this.postMessage({
                type: 'error',
                message: 'Failed to load context information'
            });
        }
    }
    /**
     * Add message to current session
     */
    addMessage(message) {
        if (this.currentSession) {
            this.currentSession.messages.push(message);
            this.postMessage({
                type: 'messageAdded',
                message
            });
        }
    }
    /**
     * Add system message
     */
    addSystemMessage(content) {
        const message = {
            id: this.generateMessageId(),
            role: 'system',
            content,
            timestamp: new Date()
        };
        this.addMessage(message);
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
     * Get AI model label
     */
    getAIModelLabel(mode) {
        switch (mode) {
            case StatusBarManager_1.AIMode.AUTO: return 'Auto AI';
            case StatusBarManager_1.AIMode.CONSENSUS: return 'Consensus';
            case StatusBarManager_1.AIMode.PARALLEL: return 'Parallel';
            case StatusBarManager_1.AIMode.SEQUENTIAL: return 'Sequential';
            case StatusBarManager_1.AIMode.GPT5_ONLY: return 'GPT-5';
            case StatusBarManager_1.AIMode.CLAUDE_ONLY: return 'Claude';
            default: return 'Unknown';
        }
    }
    /**
     * Generate unique session ID
     */
    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    /**
     * Generate unique message ID
     */
    generateMessageId() {
        return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    /**
     * Get HTML for webview
     */
    getHtmlForWebview(webview) {
        // Get resource URIs
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'media', 'chat.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'media', 'chat.css'));
        // Use a nonce to whitelist which scripts can be run
        const nonce = this.getNonce();
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
    <link href="${styleUri}" rel="stylesheet">
    <title>Dual Code Chat</title>
</head>
<body>
    <div class="chat-container">
        <!-- Header -->
        <div class="chat-header">
            <div class="header-left">
                <h3>Dual Code Chat</h3>
                <div class="ai-mode-selector">
                    <select id="aiModeSelect" title="Select AI collaboration mode">
                        <option value="auto">🔥 Auto</option>
                        <option value="consensus">🤝 Consensus</option>
                        <option value="parallel">🔀 Parallel</option>
                        <option value="sequential">➡️ Sequential</option>
                        <option value="gpt5-only">🚀 GPT-5</option>
                        <option value="claude-only">🛡️ Claude</option>
                    </select>
                </div>
            </div>
            <div class="header-right">
                <button id="contextBtn" class="icon-btn" title="Context Status">
                    <span class="codicon codicon-database"></span>
                </button>
                <button id="newSessionBtn" class="icon-btn" title="New Session">
                    <span class="codicon codicon-add"></span>
                </button>
                <button id="clearBtn" class="icon-btn" title="Clear Chat">
                    <span class="codicon codicon-clear-all"></span>
                </button>
                <button id="exportBtn" class="icon-btn" title="Export Chat">
                    <span class="codicon codicon-export"></span>
                </button>
            </div>
        </div>

        <!-- Messages -->
        <div class="messages-container" id="messagesContainer">
            <div class="welcome-message">
                <div class="welcome-icon">🤖</div>
                <h4>Welcome to Dual Code!</h4>
                <p>Your AI development assistant with GPT-5 and Claude collaboration.</p>
                <div class="quick-actions">
                    <button class="quick-action" data-action="analyze">Analyze Code</button>
                    <button class="quick-action" data-action="review">Code Review</button>
                    <button class="quick-action" data-action="debug">Debug Issue</button>
                    <button class="quick-action" data-action="optimize">Optimize</button>
                </div>
            </div>
        </div>

        <!-- Typing Indicator -->
        <div class="typing-indicator" id="typingIndicator" style="display: none;">
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            <span class="typing-text">AI is thinking...</span>
        </div>

        <!-- Input -->
        <div class="input-container">
            <div class="input-wrapper">
                <textarea 
                    id="messageInput" 
                    placeholder="Ask me anything about your code..."
                    rows="1"
                    maxlength="4000"
                ></textarea>
                <button id="sendBtn" class="send-btn" title="Send message (Ctrl+Enter)">
                    <span class="codicon codicon-send"></span>
                </button>
            </div>
            <div class="input-footer">
                <div class="char-count">
                    <span id="charCount">0</span>/4000
                </div>
                <div class="input-hints">
                    Press Ctrl+Enter to send • Use @ to reference files
                </div>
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
        this.logger.info('Disposing ChatWebviewProvider...');
        this.sessions.clear();
        this.logger.info('ChatWebviewProvider disposed');
    }
}
exports.ChatWebviewProvider = ChatWebviewProvider;
ChatWebviewProvider.viewType = 'dualCode.chatView';
//# sourceMappingURL=ChatWebviewProvider.js.map