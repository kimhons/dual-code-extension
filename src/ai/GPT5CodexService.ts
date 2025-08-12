import { AIClientManager, AIModel, AIResponse } from './AIClientManager';
import { Logger } from '../utils/Logger';
import { ErrorHandler } from '../utils/ErrorHandler';

/**
 * Code generation request interface
 */
export interface CodeGenerationRequest {
  prompt: string;
  language?: string;
  framework?: string;
  context?: string;
  style?: 'functional' | 'object-oriented' | 'procedural';
  complexity?: 'simple' | 'intermediate' | 'advanced';
  includeTests?: boolean;
  includeDocumentation?: boolean;
}

/**
 * Code generation result interface
 */
export interface CodeGenerationResult {
  code: string;
  language: string;
  explanation: string;
  tests?: string;
  documentation?: string;
  suggestions?: string[];
  confidence: number;
  metadata: {
    linesOfCode: number;
    complexity: string;
    estimatedTime: string;
  };
}

/**
 * Code analysis request interface
 */
export interface CodeAnalysisRequest {
  code: string;
  language?: string;
  analysisType: 'quality' | 'performance' | 'security' | 'architecture' | 'comprehensive';
  context?: string;
}

/**
 * Code analysis result interface
 */
export interface CodeAnalysisResult {
  summary: string;
  issues: Array<{
    type: 'error' | 'warning' | 'suggestion';
    severity: 'low' | 'medium' | 'high' | 'critical';
    message: string;
    line?: number;
    column?: number;
    suggestion?: string;
  }>;
  metrics: {
    complexity: number;
    maintainability: number;
    performance: number;
    security: number;
  };
  recommendations: string[];
}

/**
 * GPT-5 powered Codex service for advanced code generation and analysis
 */
export class GPT5CodexService implements vscode.Disposable {
  private readonly logger = Logger.getInstance();

  constructor(private readonly aiClientManager: AIClientManager) {
    this.logger.info('GPT5CodexService instance created');
  }

  /**
   * Generate code using GPT-5 with Codex-style prompting
   */
  async generateCode(request: CodeGenerationRequest): Promise<CodeGenerationResult> {
    this.logger.info('Generating code with GPT-5 Codex', { 
      language: request.language,
      complexity: request.complexity 
    });

    try {
      const systemPrompt = this.buildCodeGenerationSystemPrompt(request);
      const userPrompt = this.buildCodeGenerationUserPrompt(request);

      const response = await this.aiClientManager.requestGPT([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], {
        model: AIModel.GPT5, // Will fallback to GPT-4 Turbo until GPT-5 is available
        temperature: 0.2, // Low temperature for consistent code generation
        maxTokens: 4000
      });

      return this.parseCodeGenerationResponse(response, request);

    } catch (error) {
      this.logger.error('Code generation failed', error);
      throw ErrorHandler.createAIOperationError(
        'Failed to generate code with GPT-5 Codex',
        'CODE_GENERATION_FAILED',
        { request, error }
      );
    }
  }

  /**
   * Analyze code using GPT-5 with advanced analysis capabilities
   */
  async analyzeCode(request: CodeAnalysisRequest): Promise<CodeAnalysisResult> {
    this.logger.info('Analyzing code with GPT-5 Codex', { 
      language: request.language,
      analysisType: request.analysisType 
    });

    try {
      const systemPrompt = this.buildCodeAnalysisSystemPrompt(request);
      const userPrompt = this.buildCodeAnalysisUserPrompt(request);

      const response = await this.aiClientManager.requestGPT([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], {
        model: AIModel.GPT5, // Will fallback to GPT-4 Turbo until GPT-5 is available
        temperature: 0.3,
        maxTokens: 4000
      });

      return this.parseCodeAnalysisResponse(response, request);

    } catch (error) {
      this.logger.error('Code analysis failed', error);
      throw ErrorHandler.createAIOperationError(
        'Failed to analyze code with GPT-5 Codex',
        'CODE_ANALYSIS_FAILED',
        { request, error }
      );
    }
  }

  /**
   * Refactor code using GPT-5 with intelligent refactoring
   */
  async refactorCode(
    code: string, 
    instructions: string, 
    language?: string,
    preserveLogic = true
  ): Promise<CodeGenerationResult> {
    this.logger.info('Refactoring code with GPT-5 Codex', { language });

    const request: CodeGenerationRequest = {
      prompt: `Refactor the following code according to these instructions: ${instructions}`,
      language,
      context: code,
      includeDocumentation: true
    };

    try {
      const systemPrompt = this.buildRefactoringSystemPrompt(preserveLogic);
      const userPrompt = this.buildRefactoringUserPrompt(code, instructions, language);

      const response = await this.aiClientManager.requestGPT([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], {
        model: AIModel.GPT5,
        temperature: 0.1, // Very low temperature for refactoring
        maxTokens: 4000
      });

      return this.parseCodeGenerationResponse(response, request);

    } catch (error) {
      this.logger.error('Code refactoring failed', error);
      throw ErrorHandler.createAIOperationError(
        'Failed to refactor code with GPT-5 Codex',
        'CODE_REFACTORING_FAILED',
        { code, instructions, error }
      );
    }
  }

  /**
   * Generate tests for code using GPT-5
   */
  async generateTests(
    code: string,
    language?: string,
    testFramework?: string
  ): Promise<CodeGenerationResult> {
    this.logger.info('Generating tests with GPT-5 Codex', { language, testFramework });

    const request: CodeGenerationRequest = {
      prompt: `Generate comprehensive tests for the following code`,
      language,
      context: code,
      includeTests: true,
      includeDocumentation: true
    };

    try {
      const systemPrompt = this.buildTestGenerationSystemPrompt(testFramework);
      const userPrompt = this.buildTestGenerationUserPrompt(code, language, testFramework);

      const response = await this.aiClientManager.requestGPT([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], {
        model: AIModel.GPT5,
        temperature: 0.2,
        maxTokens: 4000
      });

      return this.parseCodeGenerationResponse(response, request);

    } catch (error) {
      this.logger.error('Test generation failed', error);
      throw ErrorHandler.createAIOperationError(
        'Failed to generate tests with GPT-5 Codex',
        'TEST_GENERATION_FAILED',
        { code, language, testFramework, error }
      );
    }
  }

  /**
   * Build system prompt for code generation
   */
  private buildCodeGenerationSystemPrompt(request: CodeGenerationRequest): string {
    return `You are GPT-5 Codex, an advanced AI code generation system. You excel at:

1. Writing clean, efficient, and maintainable code
2. Following best practices and design patterns
3. Generating comprehensive documentation
4. Creating robust test cases
5. Optimizing for performance and readability

Guidelines:
- Write production-ready code with proper error handling
- Use meaningful variable and function names
- Include inline comments for complex logic
- Follow language-specific conventions and best practices
- Consider security implications in your code
- Optimize for both performance and maintainability

${request.language ? `Language: ${request.language}` : ''}
${request.framework ? `Framework: ${request.framework}` : ''}
${request.style ? `Coding Style: ${request.style}` : ''}
${request.complexity ? `Complexity Level: ${request.complexity}` : ''}

Respond with a JSON object containing:
{
  "code": "generated code",
  "explanation": "detailed explanation of the code",
  "tests": "test code if requested",
  "documentation": "documentation if requested",
  "suggestions": ["improvement suggestions"],
  "metadata": {
    "complexity": "estimated complexity level",
    "estimatedTime": "estimated development time"
  }
}`;
  }

  /**
   * Build user prompt for code generation
   */
  private buildCodeGenerationUserPrompt(request: CodeGenerationRequest): string {
    let prompt = `Generate code for: ${request.prompt}`;
    
    if (request.context) {
      prompt += `\n\nContext:\n${request.context}`;
    }
    
    if (request.includeTests) {
      prompt += '\n\nPlease include comprehensive test cases.';
    }
    
    if (request.includeDocumentation) {
      prompt += '\n\nPlease include detailed documentation.';
    }
    
    return prompt;
  }

  /**
   * Build system prompt for code analysis
   */
  private buildCodeAnalysisSystemPrompt(request: CodeAnalysisRequest): string {
    return `You are GPT-5 Codex, an advanced AI code analysis system. You excel at:

1. Identifying code quality issues and improvements
2. Detecting security vulnerabilities and risks
3. Analyzing performance bottlenecks and optimizations
4. Evaluating architectural patterns and design
5. Providing actionable recommendations

Analysis Type: ${request.analysisType}

Respond with a JSON object containing:
{
  "summary": "overall analysis summary",
  "issues": [
    {
      "type": "error|warning|suggestion",
      "severity": "low|medium|high|critical",
      "message": "issue description",
      "line": "line number if applicable",
      "suggestion": "how to fix"
    }
  ],
  "metrics": {
    "complexity": "0-100 score",
    "maintainability": "0-100 score",
    "performance": "0-100 score",
    "security": "0-100 score"
  },
  "recommendations": ["actionable recommendations"]
}`;
  }

  /**
   * Build user prompt for code analysis
   */
  private buildCodeAnalysisUserPrompt(request: CodeAnalysisRequest): string {
    let prompt = `Analyze the following code for ${request.analysisType}:\n\n${request.code}`;
    
    if (request.context) {
      prompt += `\n\nContext: ${request.context}`;
    }
    
    return prompt;
  }

  /**
   * Build system prompt for refactoring
   */
  private buildRefactoringSystemPrompt(preserveLogic: boolean): string {
    return `You are GPT-5 Codex, an advanced AI refactoring system. You excel at:

1. Improving code structure and organization
2. Enhancing readability and maintainability
3. Optimizing performance while preserving functionality
4. Applying design patterns and best practices
5. ${preserveLogic ? 'Preserving original logic and behavior' : 'Improving logic and behavior'}

Guidelines:
- Maintain the original functionality unless explicitly asked to change it
- Improve code structure and organization
- Use meaningful names for variables, functions, and classes
- Remove code duplication and redundancy
- Apply appropriate design patterns
- Enhance error handling and edge case coverage
- Add helpful comments and documentation

Respond with the same JSON format as code generation.`;
  }

  /**
   * Build user prompt for refactoring
   */
  private buildRefactoringUserPrompt(code: string, instructions: string, language?: string): string {
    return `Refactor the following ${language || ''} code according to these instructions:

Instructions: ${instructions}

Code to refactor:
${code}`;
  }

  /**
   * Build system prompt for test generation
   */
  private buildTestGenerationSystemPrompt(testFramework?: string): string {
    return `You are GPT-5 Codex, an advanced AI test generation system. You excel at:

1. Creating comprehensive test suites with high coverage
2. Writing unit tests, integration tests, and edge case tests
3. Using appropriate testing frameworks and patterns
4. Generating meaningful test data and scenarios
5. Following testing best practices

${testFramework ? `Test Framework: ${testFramework}` : 'Use appropriate testing framework for the language'}

Guidelines:
- Create tests for all public methods and functions
- Include edge cases and error conditions
- Use descriptive test names that explain what is being tested
- Arrange-Act-Assert pattern for test structure
- Mock external dependencies appropriately
- Include both positive and negative test cases

Respond with the same JSON format as code generation.`;
  }

  /**
   * Build user prompt for test generation
   */
  private buildTestGenerationUserPrompt(code: string, language?: string, testFramework?: string): string {
    return `Generate comprehensive tests for the following ${language || ''} code${testFramework ? ` using ${testFramework}` : ''}:

${code}`;
  }

  /**
   * Parse code generation response
   */
  private parseCodeGenerationResponse(response: AIResponse, request: CodeGenerationRequest): CodeGenerationResult {
    try {
      // Try to parse as JSON first
      const parsed = JSON.parse(response.content);
      
      return {
        code: parsed.code || '',
        language: request.language || 'unknown',
        explanation: parsed.explanation || '',
        tests: parsed.tests,
        documentation: parsed.documentation,
        suggestions: parsed.suggestions || [],
        confidence: response.metadata?.confidence || 0.8,
        metadata: {
          linesOfCode: this.countLines(parsed.code || ''),
          complexity: parsed.metadata?.complexity || 'medium',
          estimatedTime: parsed.metadata?.estimatedTime || 'unknown'
        }
      };
    } catch (error) {
      // Fallback: treat entire response as code
      this.logger.warn('Failed to parse JSON response, treating as plain code', error);
      
      return {
        code: response.content,
        language: request.language || 'unknown',
        explanation: 'Generated code (parsing failed)',
        confidence: response.metadata?.confidence || 0.6,
        metadata: {
          linesOfCode: this.countLines(response.content),
          complexity: 'unknown',
          estimatedTime: 'unknown'
        }
      };
    }
  }

  /**
   * Parse code analysis response
   */
  private parseCodeAnalysisResponse(response: AIResponse, request: CodeAnalysisRequest): CodeAnalysisResult {
    try {
      const parsed = JSON.parse(response.content);
      
      return {
        summary: parsed.summary || 'Analysis completed',
        issues: parsed.issues || [],
        metrics: {
          complexity: parsed.metrics?.complexity || 50,
          maintainability: parsed.metrics?.maintainability || 50,
          performance: parsed.metrics?.performance || 50,
          security: parsed.metrics?.security || 50
        },
        recommendations: parsed.recommendations || []
      };
    } catch (error) {
      this.logger.warn('Failed to parse analysis response', error);
      
      return {
        summary: response.content,
        issues: [],
        metrics: {
          complexity: 50,
          maintainability: 50,
          performance: 50,
          security: 50
        },
        recommendations: []
      };
    }
  }

  /**
   * Count lines in code
   */
  private countLines(code: string): number {
    return code.split('\n').filter(line => line.trim().length > 0).length;
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    this.logger.info('Disposing GPT-5 Codex Service...');
    this.logger.info('GPT-5 Codex Service disposed');
  }
}

