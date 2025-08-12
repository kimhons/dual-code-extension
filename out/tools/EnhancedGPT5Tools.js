"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancedGPT5Tools = exports.ToolCategory = void 0;
const Logger_1 = require("../utils/Logger");
const ErrorHandler_1 = require("../utils/ErrorHandler");
/**
 * Tool category
 */
var ToolCategory;
(function (ToolCategory) {
    ToolCategory["ARCHITECTURAL"] = "architectural";
    ToolCategory["PERFORMANCE"] = "performance";
    ToolCategory["INNOVATION"] = "innovation";
    ToolCategory["DEBUGGING"] = "debugging";
    ToolCategory["AUTOMATION"] = "automation";
    ToolCategory["STRATEGIC"] = "strategic";
})(ToolCategory || (exports.ToolCategory = ToolCategory = {}));
/**
 * Enhanced GPT-5 Tools Manager with 24 specialized tools
 */
class EnhancedGPT5Tools {
    constructor(aiClientManager, gpt5CodexService, contextManager) {
        this.aiClientManager = aiClientManager;
        this.gpt5CodexService = gpt5CodexService;
        this.contextManager = contextManager;
        this.logger = Logger_1.Logger.getInstance();
        this.tools = new Map();
        this.logger.info('EnhancedGPT5Tools instance created');
        this.initializeTools();
    }
    /**
     * Initialize all 24 GPT-5 tools
     */
    initializeTools() {
        // Architectural Tools (4)
        this.registerTool(new ArchitecturalDesigner(this.aiClientManager, this.contextManager));
        this.registerTool(new SystemPlanner(this.aiClientManager, this.contextManager));
        this.registerTool(new PatternAnalyzer(this.aiClientManager, this.contextManager));
        this.registerTool(new ScalabilityEngineer(this.aiClientManager, this.contextManager));
        // Performance Tools (4)
        this.registerTool(new PerformanceOptimizer(this.aiClientManager, this.gpt5CodexService));
        this.registerTool(new BottleneckDetector(this.aiClientManager, this.contextManager));
        this.registerTool(new ResourceAnalyzer(this.aiClientManager, this.contextManager));
        this.registerTool(new LoadTester(this.aiClientManager, this.gpt5CodexService));
        // Innovation Tools (4)
        this.registerTool(new SolutionInnovator(this.aiClientManager, this.contextManager));
        this.registerTool(new TechnologyScout(this.aiClientManager, this.contextManager));
        this.registerTool(new AlgorithmDesigner(this.aiClientManager, this.gpt5CodexService));
        this.registerTool(new IntegrationSpecialist(this.aiClientManager, this.contextManager));
        // Debugging Tools (4)
        this.registerTool(new DeepDebugger(this.aiClientManager, this.gpt5CodexService));
        this.registerTool(new ComplexityAnalyzer(this.aiClientManager, this.contextManager));
        this.registerTool(new DependencyMapper(this.aiClientManager, this.contextManager));
        this.registerTool(new SecurityScanner(this.aiClientManager, this.contextManager));
        // Automation Tools (4)
        this.registerTool(new WorkflowAutomator(this.aiClientManager, this.gpt5CodexService));
        this.registerTool(new CICDEngineer(this.aiClientManager, this.gpt5CodexService));
        this.registerTool(new DeploymentOrchestrator(this.aiClientManager, this.gpt5CodexService));
        this.registerTool(new TestAutomator(this.aiClientManager, this.gpt5CodexService));
        // Strategic Tools (4)
        this.registerTool(new TechAdvisor(this.aiClientManager, this.contextManager));
        this.registerTool(new RoadmapPlanner(this.aiClientManager, this.contextManager));
        this.registerTool(new RiskAssessor(this.aiClientManager, this.contextManager));
        this.registerTool(new DecisionMaker(this.aiClientManager, this.contextManager));
        this.logger.info('All 24 GPT-5 tools initialized successfully');
    }
    /**
     * Register a tool
     */
    registerTool(tool) {
        this.tools.set(tool.name, tool);
        this.logger.debug('Registered tool', { name: tool.name, category: tool.category });
    }
    /**
     * Get all available tools
     */
    getTools() {
        return Array.from(this.tools.values());
    }
    /**
     * Get tools by category
     */
    getToolsByCategory(category) {
        return this.getTools().filter(tool => tool.category === category);
    }
    /**
     * Get tool by name
     */
    getTool(name) {
        return this.tools.get(name);
    }
    /**
     * Execute a tool
     */
    async executeTool(toolName, request) {
        const tool = this.tools.get(toolName);
        if (!tool) {
            throw new Error(`Tool '${toolName}' not found`);
        }
        this.logger.info('Executing tool', { toolName, category: tool.category });
        try {
            const result = await tool.execute(request);
            this.logger.info('Tool execution completed', {
                toolName,
                success: result.success,
                executionTime: result.metadata.executionTime
            });
            return result;
        }
        catch (error) {
            this.logger.error('Tool execution failed', error);
            throw ErrorHandler_1.ErrorHandler.createToolExecutionError(`Failed to execute tool '${toolName}'`, 'TOOL_EXECUTION_FAILED', { toolName, request, error });
        }
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing EnhancedGPT5Tools...');
        this.tools.clear();
        this.logger.info('EnhancedGPT5Tools disposed');
    }
}
exports.EnhancedGPT5Tools = EnhancedGPT5Tools;
// ============================================================================
// ARCHITECTURAL TOOLS (4)
// ============================================================================
/**
 * Architectural Designer - Designs system architecture and high-level structure
 */
class ArchitecturalDesigner {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'architectural-designer';
        this.description = 'Designs system architecture and high-level structure';
        this.category = ToolCategory.ARCHITECTURAL;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            // Get project context
            const projectSummary = this.contextManager.getCurrentProject() ?
                this.contextManager.getProjectSummary() : undefined;
            const systemPrompt = `You are an expert system architect. Design comprehensive system architectures that are:
1. Scalable and maintainable
2. Following best practices and design patterns
3. Optimized for the specific requirements
4. Well-documented with clear rationale

Provide detailed architectural diagrams, component descriptions, and implementation guidance.`;
            const userPrompt = `Design system architecture for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}
${projectSummary ? `Project Context: ${projectSummary.content}` : ''}

Please provide:
1. High-level architecture overview
2. Component breakdown and responsibilities
3. Data flow and communication patterns
4. Technology stack recommendations
5. Scalability considerations
6. Security architecture
7. Implementation roadmap`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to generate architectural design',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * System Planner - Creates comprehensive system planning and roadmaps
 */
class SystemPlanner {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'system-planner';
        this.description = 'Creates comprehensive system planning and roadmaps';
        this.category = ToolCategory.ARCHITECTURAL;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are an expert system planner. Create comprehensive system plans that include:
1. Requirements analysis and prioritization
2. Technical specifications and constraints
3. Resource planning and allocation
4. Timeline and milestone planning
5. Risk assessment and mitigation
6. Success metrics and KPIs

Provide actionable, detailed plans with clear deliverables.`;
            const userPrompt = `Create system plan for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Requirements breakdown (functional and non-functional)
2. Technical specifications
3. Resource requirements (team, infrastructure, tools)
4. Development phases and milestones
5. Risk analysis and mitigation strategies
6. Success criteria and metrics
7. Estimated timeline and budget considerations`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.2, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to generate system plan',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Pattern Analyzer - Analyzes and recommends design patterns
 */
class PatternAnalyzer {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'pattern-analyzer';
        this.description = 'Analyzes and recommends design patterns';
        this.category = ToolCategory.ARCHITECTURAL;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are an expert in design patterns and software architecture. Analyze code and systems to:
1. Identify existing design patterns
2. Recommend appropriate patterns for specific problems
3. Explain pattern benefits and trade-offs
4. Provide implementation guidance
5. Suggest pattern combinations and alternatives

Focus on practical, maintainable solutions.`;
            const userPrompt = `Analyze design patterns for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Current pattern analysis (if code provided)
2. Recommended patterns for the problem/requirement
3. Pattern benefits and trade-offs
4. Implementation examples and guidance
5. Alternative patterns to consider
6. Anti-patterns to avoid
7. Integration with existing codebase`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 3000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to analyze design patterns',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Scalability Engineer - Designs scalable systems and optimizations
 */
class ScalabilityEngineer {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'scalability-engineer';
        this.description = 'Designs scalable systems and optimizations';
        this.category = ToolCategory.ARCHITECTURAL;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a scalability expert. Design systems that can handle growth in:
1. User load and traffic
2. Data volume and complexity
3. Feature complexity and team size
4. Geographic distribution
5. Performance requirements

Provide practical, cost-effective scalability solutions.`;
            const userPrompt = `Design scalability solution for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Current scalability assessment
2. Bottleneck identification and analysis
3. Horizontal and vertical scaling strategies
4. Database scaling approaches
5. Caching and CDN strategies
6. Load balancing and distribution
7. Monitoring and auto-scaling setup
8. Cost optimization recommendations`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to design scalability solution',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
// ============================================================================
// PERFORMANCE TOOLS (4)
// ============================================================================
/**
 * Performance Optimizer - Optimizes code and system performance
 */
class PerformanceOptimizer {
    constructor(aiClient, gpt5CodexService) {
        this.aiClient = aiClient;
        this.gpt5CodexService = gpt5CodexService;
        this.name = 'performance-optimizer';
        this.description = 'Optimizes code and system performance';
        this.category = ToolCategory.PERFORMANCE;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            if (request.files && request.files.length > 0) {
                // Code optimization
                const optimizationResult = await this.gpt5CodexService.refactorCode(request.input, 'Optimize for performance: improve speed, reduce memory usage, eliminate bottlenecks', request.language);
                return {
                    success: true,
                    output: optimizationResult.code,
                    data: optimizationResult,
                    suggestions: optimizationResult.suggestions,
                    confidence: optimizationResult.confidence,
                    metadata: {
                        toolName: this.name,
                        executionTime: Date.now() - startTime,
                        tokensUsed: 0,
                        model: 'gpt-5-codex'
                    }
                };
            }
            else {
                // System performance analysis
                const systemPrompt = `You are a performance optimization expert. Analyze and optimize:
1. Algorithm efficiency and complexity
2. Memory usage and garbage collection
3. I/O operations and database queries
4. Network latency and bandwidth
5. Caching strategies
6. Concurrent processing

Provide specific, actionable optimization recommendations.`;
                const userPrompt = `Optimize performance for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Performance bottleneck analysis
2. Optimization opportunities and priorities
3. Specific code improvements
4. System-level optimizations
5. Monitoring and profiling recommendations
6. Performance testing strategies
7. Expected performance gains`;
                const response = await this.aiClient.requestGPT([
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ], { temperature: 0.2, maxTokens: 4000 });
                return {
                    success: true,
                    output: response.content,
                    confidence: response.metadata?.confidence || 0.85,
                    metadata: {
                        toolName: this.name,
                        executionTime: Date.now() - startTime,
                        tokensUsed: response.usage?.totalTokens || 0,
                        model: 'gpt-5'
                    }
                };
            }
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to optimize performance',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Bottleneck Detector - Identifies and analyzes performance bottlenecks
 */
class BottleneckDetector {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'bottleneck-detector';
        this.description = 'Identifies and analyzes performance bottlenecks';
        this.category = ToolCategory.PERFORMANCE;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a performance bottleneck detection expert. Identify bottlenecks in:
1. CPU-intensive operations
2. Memory allocation and usage
3. I/O operations (disk, network, database)
4. Synchronization and locking
5. Algorithm inefficiencies
6. Resource contention

Provide detailed analysis with specific solutions.`;
            const userPrompt = `Detect performance bottlenecks in: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Bottleneck identification and classification
2. Root cause analysis
3. Performance impact assessment
4. Specific optimization recommendations
5. Profiling and monitoring guidance
6. Quick wins vs long-term solutions
7. Performance testing scenarios`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.2, maxTokens: 3500 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to detect bottlenecks',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Resource Analyzer - Analyzes system resource usage and optimization
 */
class ResourceAnalyzer {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'resource-analyzer';
        this.description = 'Analyzes system resource usage and optimization';
        this.category = ToolCategory.PERFORMANCE;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a system resource optimization expert. Analyze resource usage for:
1. CPU utilization and optimization
2. Memory allocation and management
3. Storage I/O and optimization
4. Network bandwidth and latency
5. Database connections and queries
6. Third-party service usage

Provide cost-effective optimization strategies.`;
            const userPrompt = `Analyze resource usage for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Current resource utilization analysis
2. Resource bottlenecks and inefficiencies
3. Optimization opportunities
4. Cost reduction strategies
5. Capacity planning recommendations
6. Monitoring and alerting setup
7. Resource allocation best practices`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 3500 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to analyze resources',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Load Tester - Generates load testing strategies and implementations
 */
class LoadTester {
    constructor(aiClient, gpt5CodexService) {
        this.aiClient = aiClient;
        this.gpt5CodexService = gpt5CodexService;
        this.name = 'load-tester';
        this.description = 'Generates load testing strategies and implementations';
        this.category = ToolCategory.PERFORMANCE;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const testGenerationResult = await this.gpt5CodexService.generateCode({
                prompt: `Generate comprehensive load testing suite for: ${request.input}`,
                language: request.language || 'JavaScript',
                context: request.context,
                includeDocumentation: true
            });
            return {
                success: true,
                output: testGenerationResult.code,
                data: testGenerationResult,
                suggestions: testGenerationResult.suggestions,
                confidence: testGenerationResult.confidence,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: 0,
                    model: 'gpt-5-codex'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to generate load tests',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5-codex'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
// ============================================================================
// INNOVATION TOOLS (4)
// ============================================================================
/**
 * Solution Innovator - Creates innovative solutions to complex problems
 */
class SolutionInnovator {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'solution-innovator';
        this.description = 'Creates innovative solutions to complex problems';
        this.category = ToolCategory.INNOVATION;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are an innovation expert who creates breakthrough solutions. Think creatively about:
1. Novel approaches to existing problems
2. Emerging technology applications
3. Cross-industry solution adaptation
4. Unconventional problem-solving methods
5. Future-oriented design thinking
6. Disruptive innovation opportunities

Provide creative, practical, and implementable solutions.`;
            const userPrompt = `Create innovative solution for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Problem reframing and analysis
2. Multiple innovative solution approaches
3. Technology and methodology recommendations
4. Implementation feasibility assessment
5. Potential challenges and mitigation
6. Success metrics and validation methods
7. Future evolution and scaling opportunities`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.7, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.8,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to generate innovative solution',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Technology Scout - Researches and recommends emerging technologies
 */
class TechnologyScout {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'technology-scout';
        this.description = 'Researches and recommends emerging technologies';
        this.category = ToolCategory.INNOVATION;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a technology research expert. Scout and evaluate:
1. Emerging technologies and trends
2. Technology maturity and adoption
3. Integration possibilities and challenges
4. Competitive advantages and risks
5. Implementation costs and timelines
6. Future technology roadmaps

Provide strategic technology recommendations.`;
            const userPrompt = `Scout technologies for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Relevant emerging technology landscape
2. Technology evaluation and comparison
3. Adoption readiness assessment
4. Integration strategy and roadmap
5. Risk analysis and mitigation
6. Competitive advantage opportunities
7. Implementation recommendations and timeline`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.4, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.8,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to scout technologies',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Algorithm Designer - Designs custom algorithms and data structures
 */
class AlgorithmDesigner {
    constructor(aiClient, gpt5CodexService) {
        this.aiClient = aiClient;
        this.gpt5CodexService = gpt5CodexService;
        this.name = 'algorithm-designer';
        this.description = 'Designs custom algorithms and data structures';
        this.category = ToolCategory.INNOVATION;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const algorithmResult = await this.gpt5CodexService.generateCode({
                prompt: `Design and implement custom algorithm for: ${request.input}`,
                language: request.language || 'Python',
                context: request.context,
                complexity: 'advanced',
                includeTests: true,
                includeDocumentation: true
            });
            return {
                success: true,
                output: algorithmResult.code,
                data: algorithmResult,
                suggestions: algorithmResult.suggestions,
                confidence: algorithmResult.confidence,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: 0,
                    model: 'gpt-5-codex'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to design algorithm',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5-codex'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Integration Specialist - Designs system integrations and APIs
 */
class IntegrationSpecialist {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'integration-specialist';
        this.description = 'Designs system integrations and APIs';
        this.category = ToolCategory.INNOVATION;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a system integration expert. Design integrations that are:
1. Secure and reliable
2. Scalable and performant
3. Maintainable and well-documented
4. Following industry standards
5. Error-resilient with proper fallbacks
6. Monitoring and observability ready

Provide comprehensive integration solutions.`;
            const userPrompt = `Design integration for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Integration architecture and patterns
2. API design and specifications
3. Data mapping and transformation
4. Security and authentication strategy
5. Error handling and retry mechanisms
6. Monitoring and logging approach
7. Testing and validation strategy
8. Documentation and maintenance guide`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to design integration',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
// ============================================================================
// DEBUGGING TOOLS (4)
// ============================================================================
/**
 * Deep Debugger - Advanced debugging and issue resolution
 */
class DeepDebugger {
    constructor(aiClient, gpt5CodexService) {
        this.aiClient = aiClient;
        this.gpt5CodexService = gpt5CodexService;
        this.name = 'deep-debugger';
        this.description = 'Advanced debugging and issue resolution';
        this.category = ToolCategory.DEBUGGING;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            if (request.files && request.files.length > 0) {
                // Code-specific debugging
                const analysisResult = await this.gpt5CodexService.analyzeCode({
                    code: request.input,
                    language: request.language,
                    analysisType: 'comprehensive',
                    context: request.context
                });
                return {
                    success: true,
                    output: analysisResult.summary,
                    data: analysisResult,
                    suggestions: analysisResult.recommendations,
                    confidence: 0.85,
                    metadata: {
                        toolName: this.name,
                        executionTime: Date.now() - startTime,
                        tokensUsed: 0,
                        model: 'gpt-5-codex'
                    }
                };
            }
            else {
                // General debugging analysis
                const systemPrompt = `You are an expert debugger. Analyze and resolve issues through:
1. Systematic problem decomposition
2. Root cause analysis
3. Evidence-based debugging
4. Hypothesis testing approaches
5. Tool and technique recommendations
6. Prevention strategies

Provide step-by-step debugging guidance.`;
                const userPrompt = `Debug issue: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Problem analysis and categorization
2. Potential root causes
3. Debugging strategy and steps
4. Tools and techniques to use
5. Evidence to collect
6. Testing and validation approach
7. Prevention recommendations`;
                const response = await this.aiClient.requestGPT([
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ], { temperature: 0.2, maxTokens: 4000 });
                return {
                    success: true,
                    output: response.content,
                    confidence: response.metadata?.confidence || 0.85,
                    metadata: {
                        toolName: this.name,
                        executionTime: Date.now() - startTime,
                        tokensUsed: response.usage?.totalTokens || 0,
                        model: 'gpt-5'
                    }
                };
            }
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to debug issue',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Complexity Analyzer - Analyzes code and system complexity
 */
class ComplexityAnalyzer {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'complexity-analyzer';
        this.description = 'Analyzes code and system complexity';
        this.category = ToolCategory.DEBUGGING;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a complexity analysis expert. Analyze complexity in:
1. Cyclomatic complexity and control flow
2. Cognitive complexity and readability
3. Architectural complexity and coupling
4. Data complexity and relationships
5. Temporal complexity and dependencies
6. Maintenance complexity and technical debt

Provide actionable complexity reduction strategies.`;
            const userPrompt = `Analyze complexity for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Complexity metrics and assessment
2. Complexity hotspots identification
3. Impact analysis on maintainability
4. Refactoring recommendations
5. Simplification strategies
6. Complexity monitoring approach
7. Prevention best practices`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 3500 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to analyze complexity',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Dependency Mapper - Maps and analyzes system dependencies
 */
class DependencyMapper {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'dependency-mapper';
        this.description = 'Maps and analyzes system dependencies';
        this.category = ToolCategory.DEBUGGING;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const projectContext = this.contextManager.getCurrentProject();
            const dependencies = projectContext?.dependencies || [];
            const systemPrompt = `You are a dependency analysis expert. Map and analyze:
1. Direct and transitive dependencies
2. Dependency conflicts and versions
3. Security vulnerabilities
4. License compatibility
5. Maintenance status and health
6. Performance impact

Provide dependency optimization recommendations.`;
            const userPrompt = `Map dependencies for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}
${dependencies.length > 0 ? `Project Dependencies: ${JSON.stringify(dependencies, null, 2)}` : ''}

Please provide:
1. Dependency tree and relationships
2. Conflict identification and resolution
3. Security vulnerability assessment
4. License compliance analysis
5. Maintenance and update recommendations
6. Performance impact evaluation
7. Dependency reduction strategies`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to map dependencies',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Security Scanner - Scans for security vulnerabilities and issues
 */
class SecurityScanner {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'security-scanner';
        this.description = 'Scans for security vulnerabilities and issues';
        this.category = ToolCategory.DEBUGGING;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a security analysis expert. Scan for vulnerabilities in:
1. Input validation and sanitization
2. Authentication and authorization
3. Data encryption and protection
4. SQL injection and XSS vulnerabilities
5. Dependency vulnerabilities
6. Configuration security

Provide specific security recommendations and fixes.`;
            const userPrompt = `Security scan for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Security vulnerability assessment
2. Risk classification and prioritization
3. Specific vulnerability details
4. Remediation recommendations
5. Security best practices
6. Compliance considerations
7. Security testing strategies`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.2, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to scan security',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
// ============================================================================
// AUTOMATION TOOLS (4)
// ============================================================================
/**
 * Workflow Automator - Automates development workflows
 */
class WorkflowAutomator {
    constructor(aiClient, gpt5CodexService) {
        this.aiClient = aiClient;
        this.gpt5CodexService = gpt5CodexService;
        this.name = 'workflow-automator';
        this.description = 'Automates development workflows';
        this.category = ToolCategory.AUTOMATION;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const automationResult = await this.gpt5CodexService.generateCode({
                prompt: `Create workflow automation for: ${request.input}`,
                language: request.language || 'YAML',
                context: request.context,
                includeDocumentation: true
            });
            return {
                success: true,
                output: automationResult.code,
                data: automationResult,
                suggestions: automationResult.suggestions,
                confidence: automationResult.confidence,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: 0,
                    model: 'gpt-5-codex'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to create workflow automation',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5-codex'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * CI/CD Engineer - Designs and implements CI/CD pipelines
 */
class CICDEngineer {
    constructor(aiClient, gpt5CodexService) {
        this.aiClient = aiClient;
        this.gpt5CodexService = gpt5CodexService;
        this.name = 'cicd-engineer';
        this.description = 'Designs and implements CI/CD pipelines';
        this.category = ToolCategory.AUTOMATION;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const pipelineResult = await this.gpt5CodexService.generateCode({
                prompt: `Design CI/CD pipeline for: ${request.input}`,
                language: 'YAML',
                context: request.context,
                includeDocumentation: true
            });
            return {
                success: true,
                output: pipelineResult.code,
                data: pipelineResult,
                suggestions: pipelineResult.suggestions,
                confidence: pipelineResult.confidence,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: 0,
                    model: 'gpt-5-codex'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to design CI/CD pipeline',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5-codex'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Deployment Orchestrator - Orchestrates deployment strategies
 */
class DeploymentOrchestrator {
    constructor(aiClient, gpt5CodexService) {
        this.aiClient = aiClient;
        this.gpt5CodexService = gpt5CodexService;
        this.name = 'deployment-orchestrator';
        this.description = 'Orchestrates deployment strategies';
        this.category = ToolCategory.AUTOMATION;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const deploymentResult = await this.gpt5CodexService.generateCode({
                prompt: `Create deployment orchestration for: ${request.input}`,
                language: request.language || 'YAML',
                context: request.context,
                includeDocumentation: true
            });
            return {
                success: true,
                output: deploymentResult.code,
                data: deploymentResult,
                suggestions: deploymentResult.suggestions,
                confidence: deploymentResult.confidence,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: 0,
                    model: 'gpt-5-codex'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to create deployment orchestration',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5-codex'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Test Automator - Automates testing strategies and implementations
 */
class TestAutomator {
    constructor(aiClient, gpt5CodexService) {
        this.aiClient = aiClient;
        this.gpt5CodexService = gpt5CodexService;
        this.name = 'test-automator';
        this.description = 'Automates testing strategies and implementations';
        this.category = ToolCategory.AUTOMATION;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const testResult = await this.gpt5CodexService.generateTests(request.input, request.language, request.options?.testFramework);
            return {
                success: true,
                output: testResult.code,
                data: testResult,
                suggestions: testResult.suggestions,
                confidence: testResult.confidence,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: 0,
                    model: 'gpt-5-codex'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to automate tests',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5-codex'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
// ============================================================================
// STRATEGIC TOOLS (4)
// ============================================================================
/**
 * Tech Advisor - Provides strategic technology advice
 */
class TechAdvisor {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'tech-advisor';
        this.description = 'Provides strategic technology advice';
        this.category = ToolCategory.STRATEGIC;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a strategic technology advisor. Provide advice on:
1. Technology strategy and roadmaps
2. Architecture decisions and trade-offs
3. Technology stack selection
4. Investment priorities and ROI
5. Risk assessment and mitigation
6. Competitive positioning

Provide strategic, business-focused recommendations.`;
            const userPrompt = `Provide tech advice for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Strategic technology assessment
2. Recommendations and rationale
3. Implementation roadmap
4. Risk analysis and mitigation
5. Success metrics and KPIs
6. Resource requirements
7. Timeline and milestone planning`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.4, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to provide tech advice',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Roadmap Planner - Creates strategic development roadmaps
 */
class RoadmapPlanner {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'roadmap-planner';
        this.description = 'Creates strategic development roadmaps';
        this.category = ToolCategory.STRATEGIC;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a strategic roadmap planning expert. Create roadmaps that include:
1. Vision and strategic objectives
2. Milestone planning and dependencies
3. Resource allocation and timeline
4. Risk assessment and contingencies
5. Success metrics and validation
6. Stakeholder alignment

Provide actionable, realistic roadmaps.`;
            const userPrompt = `Create roadmap for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Vision and strategic goals
2. Phased development plan
3. Milestone definitions and timelines
4. Resource requirements and allocation
5. Dependency mapping and critical path
6. Risk assessment and mitigation plans
7. Success metrics and review points`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to create roadmap',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Risk Assessor - Assesses and mitigates project risks
 */
class RiskAssessor {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'risk-assessor';
        this.description = 'Assesses and mitigates project risks';
        this.category = ToolCategory.STRATEGIC;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a risk assessment expert. Analyze risks in:
1. Technical implementation risks
2. Security and compliance risks
3. Performance and scalability risks
4. Resource and timeline risks
5. Market and competitive risks
6. Operational and maintenance risks

Provide comprehensive risk mitigation strategies.`;
            const userPrompt = `Assess risks for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Risk identification and categorization
2. Probability and impact assessment
3. Risk prioritization matrix
4. Mitigation strategies and controls
5. Contingency planning
6. Monitoring and early warning systems
7. Risk communication and reporting`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to assess risks',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Decision Maker - Provides decision support and analysis
 */
class DecisionMaker {
    constructor(aiClient, contextManager) {
        this.aiClient = aiClient;
        this.contextManager = contextManager;
        this.name = 'decision-maker';
        this.description = 'Provides decision support and analysis';
        this.category = ToolCategory.STRATEGIC;
    }
    async execute(request) {
        const startTime = Date.now();
        try {
            const systemPrompt = `You are a strategic decision support expert. Analyze decisions using:
1. Multi-criteria decision analysis
2. Cost-benefit analysis
3. Risk-reward assessment
4. Stakeholder impact analysis
5. Long-term strategic alignment
6. Implementation feasibility

Provide clear, data-driven decision recommendations.`;
            const userPrompt = `Analyze decision for: ${request.input}

${request.context ? `Context: ${request.context}` : ''}

Please provide:
1. Decision framework and criteria
2. Option analysis and comparison
3. Pros and cons assessment
4. Risk and opportunity evaluation
5. Stakeholder impact analysis
6. Implementation considerations
7. Recommendation with rationale`;
            const response = await this.aiClient.requestGPT([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ], { temperature: 0.3, maxTokens: 4000 });
            return {
                success: true,
                output: response.content,
                confidence: response.metadata?.confidence || 0.85,
                metadata: {
                    toolName: this.name,
                    executionTime: Date.now() - startTime,
                    tokensUsed: response.usage?.totalTokens || 0,
                    model: 'gpt-5'
                }
            };
        }
        catch (error) {
            return this.createErrorResult(error, startTime);
        }
    }
    createErrorResult(error, startTime) {
        return {
            success: false,
            output: 'Failed to analyze decision',
            confidence: 0,
            metadata: {
                toolName: this.name,
                executionTime: Date.now() - startTime,
                tokensUsed: 0,
                model: 'gpt-5'
            },
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
//# sourceMappingURL=EnhancedGPT5Tools.js.map