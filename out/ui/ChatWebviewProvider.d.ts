import * as vscode from 'vscode';
import { AIClientManager } from '../ai/AIClientManager';
import { AICoordinationEngine } from '../ai/AICoordinationEngine';
import { ContextManager } from '../core/ContextManager';
import { AIMode } from './StatusBarManager';
/**
 * Chat message interface
 */
export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    aiModel?: string;
    mode?: AIMode;
    metadata?: {
        tokensUsed?: number;
        responseTime?: number;
        confidence?: number;
        context?: string[];
    };
}
/**
 * Chat session interface
 */
export interface ChatSession {
    id: string;
    name: string;
    messages: ChatMessage[];
    createdAt: Date;
    lastActivity: Date;
    mode: AIMode;
    projectPath?: string;
}
/**
 * Chat webview provider for VS Code
 */
export declare class ChatWebviewProvider implements vscode.WebviewViewProvider {
    private readonly extensionUri;
    private readonly aiClientManager;
    private readonly coordinationEngine;
    private readonly contextManager;
    static readonly viewType = "dualCode.chatView";
    private readonly logger;
    private readonly eventEmitter;
    private webviewView?;
    private currentSession?;
    private sessions;
    constructor(extensionUri: vscode.Uri, aiClientManager: AIClientManager, coordinationEngine: AICoordinationEngine, contextManager: ContextManager);
    /**
     * Setup event listeners
     */
    private setupEventListeners;
    /**
     * Resolve webview view
     */
    resolveWebviewView(webviewView: vscode.WebviewView, context: vscode.WebviewViewResolveContext, token: vscode.CancellationToken): void;
    /**
     * Initialize chat interface
     */
    private initializeChat;
    /**
     * Create new chat session
     */
    private createNewSession;
    /**
     * Handle messages from webview
     */
    private handleWebviewMessage;
    /**
     * Handle user message
     */
    private handleUserMessage;
    /**
     * Generate AI response
     */
    private generateAIResponse;
    /**
     * Get system prompt with context
     */
    private getSystemPrompt;
    /**
     * Handle mode change
     */
    private handleModeChange;
    /**
     * Handle clear chat
     */
    private handleClearChat;
    /**
     * Handle new session
     */
    private handleNewSession;
    /**
     * Handle load session
     */
    private handleLoadSession;
    /**
     * Handle delete session
     */
    private handleDeleteSession;
    /**
     * Handle export chat
     */
    private handleExportChat;
    /**
     * Handle context request
     */
    private handleContextRequest;
    /**
     * Add message to current session
     */
    private addMessage;
    /**
     * Add system message
     */
    private addSystemMessage;
    /**
     * Post message to webview
     */
    private postMessage;
    /**
     * Get AI model label
     */
    private getAIModelLabel;
    /**
     * Generate unique session ID
     */
    private generateSessionId;
    /**
     * Generate unique message ID
     */
    private generateMessageId;
    /**
     * Get HTML for webview
     */
    private getHtmlForWebview;
    /**
     * Generate nonce for CSP
     */
    private getNonce;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=ChatWebviewProvider.d.ts.map