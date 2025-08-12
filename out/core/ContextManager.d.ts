import * as vscode from 'vscode';
import { ConfigurationManager } from './ConfigurationManager';
import { EventEmitter } from '../utils/EventEmitter';
/**
 * File context information
 */
export interface FileContext {
    path: string;
    relativePath: string;
    language: string;
    size: number;
    lastModified: Date;
    content?: string;
    summary?: string;
    dependencies?: string[];
    exports?: string[];
    imports?: string[];
    functions?: string[];
    classes?: string[];
    complexity?: number;
    importance?: number;
}
/**
 * Project context information
 */
export interface ProjectContext {
    id: string;
    name: string;
    rootPath: string;
    type: 'web' | 'mobile' | 'desktop' | 'library' | 'api' | 'unknown';
    framework?: string;
    language: string;
    packageManager?: 'npm' | 'yarn' | 'pnpm' | 'pip' | 'composer' | 'maven' | 'gradle';
    totalFiles: number;
    totalLinesOfCode: number;
    lastAnalyzed: Date;
    files: Map<string, FileContext>;
    structure: ProjectStructure;
    dependencies: ProjectDependency[];
    metadata: ProjectMetadata;
}
/**
 * Project structure information
 */
export interface ProjectStructure {
    directories: string[];
    entryPoints: string[];
    configFiles: string[];
    testFiles: string[];
    documentationFiles: string[];
    buildFiles: string[];
    sourceFiles: string[];
}
/**
 * Project dependency information
 */
export interface ProjectDependency {
    name: string;
    version: string;
    type: 'production' | 'development' | 'peer' | 'optional';
    description?: string;
}
/**
 * Project metadata
 */
export interface ProjectMetadata {
    description?: string;
    version?: string;
    author?: string;
    license?: string;
    repository?: string;
    homepage?: string;
    keywords?: string[];
    scripts?: Record<string, string>;
}
/**
 * Context chunk for AI processing
 */
export interface ContextChunk {
    id: string;
    type: 'file' | 'directory' | 'summary' | 'dependency';
    content: string;
    metadata: {
        path?: string;
        language?: string;
        importance: number;
        tokenCount: number;
        lastUpdated: Date;
    };
}
/**
 * Context query parameters
 */
export interface ContextQuery {
    maxTokens?: number;
    includeTypes?: ('file' | 'directory' | 'summary' | 'dependency')[];
    excludePaths?: string[];
    focusAreas?: string[];
    language?: string;
    importance?: 'low' | 'medium' | 'high' | 'critical';
}
/**
 * Manages project context and provides intelligent context chunks for AI processing
 * Handles large codebases (200k+ LOC) efficiently
 */
export declare class ContextManager implements vscode.Disposable {
    private readonly configManager;
    private readonly eventEmitter;
    private readonly logger;
    private currentProject?;
    private contextCache;
    private fileWatcher?;
    private isAnalyzing;
    private analysisQueue;
    constructor(configManager: ConfigurationManager, eventEmitter: EventEmitter);
    /**
     * Initialize context for a workspace
     */
    initializeContext(workspaceUri?: vscode.Uri): Promise<ProjectContext | undefined>;
    /**
     * Get intelligent context chunks for AI processing
     */
    getContextChunks(query?: ContextQuery): Promise<ContextChunk[]>;
    /**
     * Get context for specific files
     */
    getFileContext(filePaths: string[]): Promise<ContextChunk[]>;
    /**
     * Get project summary context
     */
    getProjectSummary(): ContextChunk;
    /**
     * Update context when files change
     */
    updateFileContext(filePath: string): Promise<void>;
    /**
     * Remove file from context
     */
    removeFileContext(filePath: string): Promise<void>;
    /**
     * Get current project context
     */
    getCurrentProject(): ProjectContext | undefined;
    /**
     * Refresh entire project context
     */
    refreshContext(): Promise<void>;
    /**
     * Analyze project structure and content
     */
    private analyzeProject;
    /**
     * Analyze project structure (directories, file types)
     */
    private analyzeProjectStructure;
    /**
     * Analyze subdirectory (with depth limit)
     */
    private analyzeSubdirectory;
    /**
     * Categorize file based on name and extension
     */
    private categorizeFile;
    /**
     * Detect project type and framework
     */
    private detectProjectType;
    /**
     * Analyze project dependencies
     */
    private analyzeDependencies;
    /**
     * Analyze NPM dependencies
     */
    private analyzeNpmDependencies;
    /**
     * Analyze pip dependencies
     */
    private analyzePipDependencies;
    /**
     * Analyze all project files
     */
    private analyzeProjectFiles;
    /**
     * Analyze individual file
     */
    private analyzeFile;
    /**
     * Analyze code structure (imports, exports, functions, classes)
     */
    private analyzeCodeStructure;
    /**
     * Analyze JavaScript/TypeScript structure
     */
    private analyzeJavaScriptStructure;
    /**
     * Analyze Python structure
     */
    private analyzePythonStructure;
    /**
     * Calculate file complexity (simple metric)
     */
    private calculateComplexity;
    /**
     * Calculate file importance based on various factors
     */
    private calculateFileImportance;
    /**
     * Calculate project metrics
     */
    private calculateProjectMetrics;
    /**
     * Generate context chunks based on query
     */
    private generateContextChunks;
    /**
     * Select relevant files based on query and importance
     */
    private selectRelevantFiles;
    /**
     * Calculate relevance score for focus areas
     */
    private calculateRelevanceScore;
    /**
     * Get minimum importance threshold for query
     */
    private getMinImportanceThreshold;
    /**
     * Generate project summary
     */
    private generateProjectSummary;
    /**
     * Estimate token count for text
     */
    private estimateTokenCount;
    /**
     * Generate cache key for query
     */
    private generateCacheKey;
    /**
     * Generate project ID
     */
    private generateProjectId;
    /**
     * Load cached context
     */
    private loadCachedContext;
    /**
     * Save cached context
     */
    private saveCachedContext;
    /**
     * Check if cached context is still valid
     */
    private isContextValid;
    /**
     * Clear cache entries related to a file
     */
    private clearRelatedCache;
    /**
     * Update project metadata after changes
     */
    private updateProjectMetadata;
    /**
     * Read file content
     */
    private readFileContent;
    /**
     * Detect programming language from file path
     */
    private detectLanguage;
    /**
     * Check if directory should be ignored
     */
    private shouldIgnoreDirectory;
    /**
     * Check if file is a config file
     */
    private isConfigFile;
    /**
     * Check if file is a test file
     */
    private isTestFile;
    /**
     * Check if file is documentation
     */
    private isDocumentationFile;
    /**
     * Check if file is a build file
     */
    private isBuildFile;
    /**
     * Check if file is a source file
     */
    private isSourceFile;
    /**
     * Check if file is an entry point
     */
    private isEntryPoint;
    /**
     * Setup file watcher
     */
    private setupFileWatcher;
    /**
     * Dispose of resources
     */
    dispose(): void;
}
//# sourceMappingURL=ContextManager.d.ts.map