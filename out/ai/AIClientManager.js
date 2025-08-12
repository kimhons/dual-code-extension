"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIClientManager = exports.AIModel = void 0;
const openai_1 = __importDefault(require("openai"));
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
const Logger_1 = require("../utils/Logger");
const ErrorHandler_1 = require("../utils/ErrorHandler");
/**
 * AI model types supported by the extension
 */
var AIModel;
(function (AIModel) {
    AIModel["GPT5"] = "gpt-5";
    AIModel["GPT4"] = "gpt-4";
    AIModel["GPT4_TURBO"] = "gpt-4-turbo-preview";
    AIModel["CLAUDE_3_5_SONNET"] = "claude-3-5-sonnet-20241022";
    AIModel["CLAUDE_3_OPUS"] = "claude-3-opus-20240229";
    AIModel["CLAUDE_3_HAIKU"] = "claude-3-haiku-20240307";
})(AIModel || (exports.AIModel = AIModel = {}));
/**
 * Manages AI client connections and requests
 */
class AIClientManager {
    constructor(configManager) {
        this.configManager = configManager;
        this.logger = Logger_1.Logger.getInstance();
        this.isInitialized = false;
        this.logger.info('AIClientManager instance created');
    }
    /**
     * Initialize AI clients
     */
    async initialize() {
        if (this.isInitialized) {
            this.logger.warn('AIClientManager already initialized');
            return;
        }
        try {
            this.logger.info('Initializing AI clients...');
            // Initialize OpenAI client
            if (this.configManager.hasOpenAIKey()) {
                this.initializeOpenAIClient();
            }
            else {
                this.logger.warn('OpenAI API key not configured');
            }
            // Initialize Anthropic client
            if (this.configManager.hasAnthropicKey()) {
                this.initializeAnthropicClient();
            }
            else {
                this.logger.warn('Anthropic API key not configured');
            }
            // Validate at least one client is available
            if (!this.openaiClient && !this.anthropicClient) {
                throw ErrorHandler_1.ErrorHandler.createConfigurationError('No AI API keys configured. Please configure at least one API key.', 'NO_API_KEYS');
            }
            this.isInitialized = true;
            this.logger.info('AI clients initialized successfully');
        }
        catch (error) {
            this.logger.error('Failed to initialize AI clients', error);
            throw error;
        }
    }
    /**
     * Initialize OpenAI client
     */
    initializeOpenAIClient() {
        try {
            const apiKey = this.configManager.getOpenAIKey();
            this.openaiClient = new openai_1.default({
                apiKey,
                timeout: 60000,
                maxRetries: 3,
            });
            this.logger.info('OpenAI client initialized');
        }
        catch (error) {
            this.logger.error('Failed to initialize OpenAI client', error);
            throw ErrorHandler_1.ErrorHandler.createConfigurationError('Invalid OpenAI API key configuration', 'INVALID_OPENAI_KEY', error);
        }
    }
    /**
     * Initialize Anthropic client
     */
    initializeAnthropicClient() {
        try {
            const apiKey = this.configManager.getAnthropicKey();
            this.anthropicClient = new sdk_1.default({
                apiKey,
                timeout: 60000,
                maxRetries: 3,
            });
            this.logger.info('Anthropic client initialized');
        }
        catch (error) {
            this.logger.error('Failed to initialize Anthropic client', error);
            throw ErrorHandler_1.ErrorHandler.createConfigurationError('Invalid Anthropic API key configuration', 'INVALID_ANTHROPIC_KEY', error);
        }
    }
    /**
     * Send a request to GPT models
     */
    async requestGPT(messages, options = {}) {
        if (!this.openaiClient) {
            throw ErrorHandler_1.ErrorHandler.createConfigurationError('OpenAI client not initialized. Please configure your OpenAI API key.', 'OPENAI_NOT_CONFIGURED');
        }
        try {
            const model = options.model || AIModel.GPT4_TURBO; // Default to GPT-4 Turbo until GPT-5 is available
            this.logger.debug(`Sending request to ${model}`, {
                messageCount: messages.length,
                temperature: options.temperature
            });
            const response = await this.openaiClient.chat.completions.create({
                model: model === AIModel.GPT5 ? AIModel.GPT4_TURBO : model,
                messages: messages,
                temperature: options.temperature ?? 0.7,
                max_tokens: options.maxTokens ?? 4000,
                tools: options.tools,
                tool_choice: options.toolChoice,
            });
            const content = response.choices[0]?.message?.content || '';
            return {
                content,
                model,
                usage: {
                    promptTokens: response.usage?.prompt_tokens || 0,
                    completionTokens: response.usage?.completion_tokens || 0,
                    totalTokens: response.usage?.total_tokens || 0,
                },
                metadata: {
                    confidence: this.calculateConfidence(response),
                }
            };
        }
        catch (error) {
            this.logger.error(`GPT request failed for model ${options.model}`, error);
            throw ErrorHandler_1.ErrorHandler.createAPIError(`GPT request failed: ${error instanceof Error ? error.message : String(error)}`, 'GPT_REQUEST_FAILED', { model: options.model, error });
        }
    }
    /**
     * Send a request to Claude models
     */
    async requestClaude(messages, options = {}) {
        if (!this.anthropicClient) {
            throw ErrorHandler_1.ErrorHandler.createConfigurationError('Anthropic client not initialized. Please configure your Anthropic API key.', 'ANTHROPIC_NOT_CONFIGURED');
        }
        try {
            const model = options.model || AIModel.CLAUDE_3_5_SONNET;
            this.logger.debug(`Sending request to ${model}`, {
                messageCount: messages.length,
                temperature: options.temperature
            });
            // Convert messages to Anthropic format
            const systemMessage = messages.find(m => m.role === 'system')?.content || '';
            const conversationMessages = messages
                .filter(m => m.role !== 'system')
                .map(m => ({
                role: m.role,
                content: m.content
            }));
            const response = await this.anthropicClient.messages.create({
                model,
                messages: conversationMessages,
                system: systemMessage || options.systemPrompt,
                max_tokens: options.maxTokens ?? 4000,
                temperature: options.temperature ?? 0.7,
            });
            const content = response.content
                .filter(block => block.type === 'text')
                .map(block => block.text)
                .join('\n');
            return {
                content,
                model,
                usage: {
                    promptTokens: response.usage.input_tokens,
                    completionTokens: response.usage.output_tokens,
                    totalTokens: response.usage.input_tokens + response.usage.output_tokens,
                },
                metadata: {
                    confidence: this.calculateClaudeConfidence(response),
                }
            };
        }
        catch (error) {
            this.logger.error(`Claude request failed for model ${options.model}`, error);
            throw ErrorHandler_1.ErrorHandler.createAPIError(`Claude request failed: ${error instanceof Error ? error.message : String(error)}`, 'CLAUDE_REQUEST_FAILED', { model: options.model, error });
        }
    }
    /**
     * Send a request to the optimal model based on task type
     */
    async requestOptimal(messages, taskType, options = {}) {
        const optimalModel = this.getOptimalModel(taskType);
        if (this.isGPTModel(optimalModel)) {
            return this.requestGPT(messages, { ...options, model: optimalModel });
        }
        else {
            return this.requestClaude(messages, { ...options, model: optimalModel });
        }
    }
    /**
     * Get the optimal model for a specific task type
     */
    getOptimalModel(taskType) {
        switch (taskType) {
            case 'architecture':
            case 'performance':
                return AIModel.GPT5; // GPT-5 for strategic thinking
            case 'quality':
            case 'security':
                return AIModel.CLAUDE_3_5_SONNET; // Claude for quality and security
            default:
                return AIModel.GPT4_TURBO; // Default to GPT-4 Turbo
        }
    }
    /**
     * Check if a model is a GPT model
     */
    isGPTModel(model) {
        return model.startsWith('gpt-');
    }
    /**
     * Calculate confidence score for GPT responses
     */
    calculateConfidence(response) {
        // Simple confidence calculation based on response characteristics
        const choice = response.choices[0];
        if (!choice)
            return 0.5;
        let confidence = 0.8; // Base confidence
        // Adjust based on finish reason
        if (choice.finish_reason === 'stop') {
            confidence += 0.1;
        }
        else if (choice.finish_reason === 'length') {
            confidence -= 0.2;
        }
        // Adjust based on content length (very short responses might be less confident)
        const contentLength = choice.message?.content?.length || 0;
        if (contentLength < 50) {
            confidence -= 0.1;
        }
        else if (contentLength > 1000) {
            confidence += 0.1;
        }
        return Math.max(0.1, Math.min(1.0, confidence));
    }
    /**
     * Calculate confidence score for Claude responses
     */
    calculateClaudeConfidence(response) {
        // Simple confidence calculation for Claude responses
        let confidence = 0.8; // Base confidence
        // Adjust based on response length and structure
        const contentBlocks = response.content || [];
        if (contentBlocks.length === 0) {
            confidence = 0.3;
        }
        else {
            const totalLength = contentBlocks
                .filter((block) => block.type === 'text')
                .reduce((sum, block) => sum + (block.text?.length || 0), 0);
            if (totalLength < 50) {
                confidence -= 0.1;
            }
            else if (totalLength > 1000) {
                confidence += 0.1;
            }
        }
        return Math.max(0.1, Math.min(1.0, confidence));
    }
    /**
     * Test API connections
     */
    async testConnections() {
        const results = { openai: false, anthropic: false };
        // Test OpenAI connection
        if (this.openaiClient) {
            try {
                await this.requestGPT([
                    { role: 'user', content: 'Hello, this is a connection test.' }
                ], { maxTokens: 10 });
                results.openai = true;
                this.logger.info('OpenAI connection test successful');
            }
            catch (error) {
                this.logger.warn('OpenAI connection test failed', error);
            }
        }
        // Test Anthropic connection
        if (this.anthropicClient) {
            try {
                await this.requestClaude([
                    { role: 'user', content: 'Hello, this is a connection test.' }
                ], { maxTokens: 10 });
                results.anthropic = true;
                this.logger.info('Anthropic connection test successful');
            }
            catch (error) {
                this.logger.warn('Anthropic connection test failed', error);
            }
        }
        return results;
    }
    /**
     * Update configuration (called when config changes)
     */
    async updateConfiguration() {
        this.logger.info('Updating AI client configuration...');
        // Reinitialize clients with new configuration
        this.openaiClient = undefined;
        this.anthropicClient = undefined;
        this.isInitialized = false;
        await this.initialize();
    }
    /**
     * Check if AI clients are available
     */
    hasOpenAI() {
        return !!this.openaiClient;
    }
    hasAnthropic() {
        return !!this.anthropicClient;
    }
    hasAnyClient() {
        return this.hasOpenAI() || this.hasAnthropic();
    }
    /**
     * Get available models
     */
    getAvailableModels() {
        const models = [];
        if (this.hasOpenAI()) {
            models.push(AIModel.GPT5, AIModel.GPT4, AIModel.GPT4_TURBO);
        }
        if (this.hasAnthropic()) {
            models.push(AIModel.CLAUDE_3_5_SONNET, AIModel.CLAUDE_3_OPUS, AIModel.CLAUDE_3_HAIKU);
        }
        return models;
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing AI Client Manager...');
        // OpenAI and Anthropic clients don't need explicit disposal
        this.openaiClient = undefined;
        this.anthropicClient = undefined;
        this.isInitialized = false;
        this.logger.info('AI Client Manager disposed');
    }
}
exports.AIClientManager = AIClientManager;
//# sourceMappingURL=AIClientManager.js.map