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
exports.ContextManager = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs/promises"));
const Logger_1 = require("../utils/Logger");
const ErrorHandler_1 = require("../utils/ErrorHandler");
/**
 * Manages project context and provides intelligent context chunks for AI processing
 * Handles large codebases (200k+ LOC) efficiently
 */
class ContextManager {
    constructor(configManager, eventEmitter) {
        this.configManager = configManager;
        this.eventEmitter = eventEmitter;
        this.logger = Logger_1.Logger.getInstance();
        this.contextCache = new Map();
        this.isAnalyzing = false;
        this.analysisQueue = [];
        this.logger.info('ContextManager instance created');
        this.setupFileWatcher();
    }
    /**
     * Initialize context for a workspace
     */
    async initializeContext(workspaceUri) {
        const workspace = workspaceUri || vscode.workspace.workspaceFolders?.[0]?.uri;
        if (!workspace) {
            this.logger.warn('No workspace found for context initialization');
            return undefined;
        }
        this.logger.info('Initializing context for workspace', { path: workspace.fsPath });
        try {
            // Check if we have cached context
            const projectId = this.generateProjectId(workspace.fsPath);
            const cachedContext = await this.loadCachedContext(projectId);
            if (cachedContext && this.isContextValid(cachedContext)) {
                this.logger.info('Using cached project context');
                this.currentProject = cachedContext;
                this.eventEmitter.emit('context:initialized', { project: this.currentProject });
                return this.currentProject;
            }
            // Analyze project from scratch
            this.currentProject = await this.analyzeProject(workspace.fsPath);
            // Cache the context
            await this.saveCachedContext(this.currentProject);
            this.eventEmitter.emit('context:initialized', { project: this.currentProject });
            this.logger.info('Context initialized successfully', {
                totalFiles: this.currentProject.totalFiles,
                totalLOC: this.currentProject.totalLinesOfCode
            });
            return this.currentProject;
        }
        catch (error) {
            this.logger.error('Failed to initialize context', error);
            throw ErrorHandler_1.ErrorHandler.createContextError('Failed to initialize project context', 'CONTEXT_INITIALIZATION_FAILED', { workspace: workspace.fsPath, error });
        }
    }
    /**
     * Get intelligent context chunks for AI processing
     */
    async getContextChunks(query = {}) {
        if (!this.currentProject) {
            throw new Error('No project context available. Call initializeContext first.');
        }
        this.logger.debug('Getting context chunks', query);
        try {
            const cacheKey = this.generateCacheKey(query);
            // Check cache first
            if (this.contextCache.has(cacheKey)) {
                const cached = this.contextCache.get(cacheKey);
                this.logger.debug('Returning cached context chunks', { count: cached.length });
                return cached;
            }
            // Generate new chunks
            const chunks = await this.generateContextChunks(query);
            // Cache the result
            this.contextCache.set(cacheKey, chunks);
            this.logger.debug('Generated new context chunks', { count: chunks.length });
            return chunks;
        }
        catch (error) {
            this.logger.error('Failed to get context chunks', error);
            throw ErrorHandler_1.ErrorHandler.createContextError('Failed to generate context chunks', 'CONTEXT_CHUNKS_FAILED', { query, error });
        }
    }
    /**
     * Get context for specific files
     */
    async getFileContext(filePaths) {
        if (!this.currentProject) {
            throw new Error('No project context available');
        }
        const chunks = [];
        for (const filePath of filePaths) {
            const fileContext = this.currentProject.files.get(filePath);
            if (fileContext) {
                chunks.push({
                    id: `file:${filePath}`,
                    type: 'file',
                    content: fileContext.content || await this.readFileContent(filePath),
                    metadata: {
                        path: filePath,
                        language: fileContext.language,
                        importance: fileContext.importance || 0.5,
                        tokenCount: this.estimateTokenCount(fileContext.content || ''),
                        lastUpdated: fileContext.lastModified
                    }
                });
            }
        }
        return chunks;
    }
    /**
     * Get project summary context
     */
    getProjectSummary() {
        if (!this.currentProject) {
            throw new Error('No project context available');
        }
        const summary = this.generateProjectSummary(this.currentProject);
        return {
            id: 'project:summary',
            type: 'summary',
            content: summary,
            metadata: {
                importance: 1.0,
                tokenCount: this.estimateTokenCount(summary),
                lastUpdated: this.currentProject.lastAnalyzed
            }
        };
    }
    /**
     * Update context when files change
     */
    async updateFileContext(filePath) {
        if (!this.currentProject) {
            return;
        }
        this.logger.debug('Updating file context', { filePath });
        try {
            const fileContext = await this.analyzeFile(filePath);
            this.currentProject.files.set(filePath, fileContext);
            // Clear related cache entries
            this.clearRelatedCache(filePath);
            // Update project metadata
            this.updateProjectMetadata();
            this.eventEmitter.emit('context:file:updated', { filePath, fileContext });
        }
        catch (error) {
            this.logger.error('Failed to update file context', error);
        }
    }
    /**
     * Remove file from context
     */
    async removeFileContext(filePath) {
        if (!this.currentProject) {
            return;
        }
        this.logger.debug('Removing file context', { filePath });
        this.currentProject.files.delete(filePath);
        this.clearRelatedCache(filePath);
        this.updateProjectMetadata();
        this.eventEmitter.emit('context:file:removed', { filePath });
    }
    /**
     * Get current project context
     */
    getCurrentProject() {
        return this.currentProject;
    }
    /**
     * Refresh entire project context
     */
    async refreshContext() {
        if (!this.currentProject) {
            return;
        }
        this.logger.info('Refreshing project context');
        try {
            const refreshedProject = await this.analyzeProject(this.currentProject.rootPath);
            this.currentProject = refreshedProject;
            // Clear all cache
            this.contextCache.clear();
            // Save updated context
            await this.saveCachedContext(this.currentProject);
            this.eventEmitter.emit('context:refreshed', { project: this.currentProject });
        }
        catch (error) {
            this.logger.error('Failed to refresh context', error);
            throw error;
        }
    }
    /**
     * Analyze project structure and content
     */
    async analyzeProject(rootPath) {
        this.logger.info('Analyzing project', { rootPath });
        this.isAnalyzing = true;
        try {
            const projectId = this.generateProjectId(rootPath);
            const projectName = path.basename(rootPath);
            // Initialize project context
            const project = {
                id: projectId,
                name: projectName,
                rootPath,
                type: 'unknown',
                language: 'unknown',
                totalFiles: 0,
                totalLinesOfCode: 0,
                lastAnalyzed: new Date(),
                files: new Map(),
                structure: {
                    directories: [],
                    entryPoints: [],
                    configFiles: [],
                    testFiles: [],
                    documentationFiles: [],
                    buildFiles: [],
                    sourceFiles: []
                },
                dependencies: [],
                metadata: {}
            };
            // Analyze project structure
            await this.analyzeProjectStructure(project);
            // Detect project type and framework
            this.detectProjectType(project);
            // Analyze dependencies
            await this.analyzeDependencies(project);
            // Analyze files (with progress tracking)
            await this.analyzeProjectFiles(project);
            // Calculate project metrics
            this.calculateProjectMetrics(project);
            this.logger.info('Project analysis completed', {
                totalFiles: project.totalFiles,
                totalLOC: project.totalLinesOfCode,
                type: project.type,
                framework: project.framework
            });
            return project;
        }
        finally {
            this.isAnalyzing = false;
        }
    }
    /**
     * Analyze project structure (directories, file types)
     */
    async analyzeProjectStructure(project) {
        const entries = await fs.readdir(project.rootPath, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(project.rootPath, entry.name);
            if (entry.isDirectory()) {
                // Skip common ignore directories
                if (this.shouldIgnoreDirectory(entry.name)) {
                    continue;
                }
                project.structure.directories.push(entry.name);
                // Recursively analyze subdirectories (with depth limit)
                await this.analyzeSubdirectory(project, fullPath, 1);
            }
            else if (entry.isFile()) {
                this.categorizeFile(project, entry.name, fullPath);
            }
        }
    }
    /**
     * Analyze subdirectory (with depth limit)
     */
    async analyzeSubdirectory(project, dirPath, depth) {
        if (depth > 5) { // Limit recursion depth
            return;
        }
        try {
            const entries = await fs.readdir(dirPath, { withFileTypes: true });
            for (const entry of entries) {
                const fullPath = path.join(dirPath, entry.name);
                if (entry.isDirectory() && !this.shouldIgnoreDirectory(entry.name)) {
                    await this.analyzeSubdirectory(project, fullPath, depth + 1);
                }
                else if (entry.isFile()) {
                    this.categorizeFile(project, entry.name, fullPath);
                }
            }
        }
        catch (error) {
            this.logger.warn('Failed to analyze subdirectory', { dirPath, error });
        }
    }
    /**
     * Categorize file based on name and extension
     */
    categorizeFile(project, fileName, fullPath) {
        const ext = path.extname(fileName).toLowerCase();
        const baseName = path.basename(fileName, ext);
        // Config files
        if (this.isConfigFile(fileName)) {
            project.structure.configFiles.push(fullPath);
        }
        // Test files
        else if (this.isTestFile(fileName)) {
            project.structure.testFiles.push(fullPath);
        }
        // Documentation files
        else if (this.isDocumentationFile(fileName)) {
            project.structure.documentationFiles.push(fullPath);
        }
        // Build files
        else if (this.isBuildFile(fileName)) {
            project.structure.buildFiles.push(fullPath);
        }
        // Source files
        else if (this.isSourceFile(ext)) {
            project.structure.sourceFiles.push(fullPath);
            // Check if it's an entry point
            if (this.isEntryPoint(fileName, baseName)) {
                project.structure.entryPoints.push(fullPath);
            }
        }
    }
    /**
     * Detect project type and framework
     */
    detectProjectType(project) {
        const configFiles = project.structure.configFiles.map(f => path.basename(f));
        const hasFile = (name) => configFiles.includes(name);
        // Detect framework and type
        if (hasFile('package.json')) {
            project.packageManager = 'npm';
            if (hasFile('next.config.js') || hasFile('next.config.ts')) {
                project.framework = 'Next.js';
                project.type = 'web';
            }
            else if (hasFile('nuxt.config.js') || hasFile('nuxt.config.ts')) {
                project.framework = 'Nuxt.js';
                project.type = 'web';
            }
            else if (hasFile('vue.config.js') || hasFile('vite.config.js')) {
                project.framework = 'Vue.js';
                project.type = 'web';
            }
            else if (hasFile('angular.json')) {
                project.framework = 'Angular';
                project.type = 'web';
            }
            else if (hasFile('gatsby-config.js')) {
                project.framework = 'Gatsby';
                project.type = 'web';
            }
            else if (project.structure.sourceFiles.some(f => f.includes('App.tsx') || f.includes('App.jsx'))) {
                project.framework = 'React';
                project.type = 'web';
            }
            else {
                project.type = 'web';
            }
            project.language = 'JavaScript';
            if (project.structure.sourceFiles.some(f => f.endsWith('.ts') || f.endsWith('.tsx'))) {
                project.language = 'TypeScript';
            }
        }
        else if (hasFile('requirements.txt') || hasFile('pyproject.toml') || hasFile('setup.py')) {
            project.language = 'Python';
            project.packageManager = 'pip';
            if (hasFile('manage.py')) {
                project.framework = 'Django';
                project.type = 'web';
            }
            else if (project.structure.sourceFiles.some(f => f.includes('app.py') || f.includes('main.py'))) {
                project.framework = 'Flask';
                project.type = 'api';
            }
            else {
                project.type = 'library';
            }
        }
        else if (hasFile('composer.json')) {
            project.language = 'PHP';
            project.packageManager = 'composer';
            project.type = 'web';
        }
        else if (hasFile('pom.xml')) {
            project.language = 'Java';
            project.packageManager = 'maven';
            project.type = 'api';
        }
        else if (hasFile('build.gradle') || hasFile('build.gradle.kts')) {
            project.language = 'Java';
            project.packageManager = 'gradle';
            project.type = 'api';
        }
        else if (hasFile('Cargo.toml')) {
            project.language = 'Rust';
            project.type = 'library';
        }
        else if (hasFile('go.mod')) {
            project.language = 'Go';
            project.type = 'api';
        }
    }
    /**
     * Analyze project dependencies
     */
    async analyzeDependencies(project) {
        try {
            if (project.packageManager === 'npm') {
                await this.analyzeNpmDependencies(project);
            }
            else if (project.packageManager === 'pip') {
                await this.analyzePipDependencies(project);
            }
            // Add other package managers as needed
        }
        catch (error) {
            this.logger.warn('Failed to analyze dependencies', error);
        }
    }
    /**
     * Analyze NPM dependencies
     */
    async analyzeNpmDependencies(project) {
        const packageJsonPath = path.join(project.rootPath, 'package.json');
        try {
            const content = await fs.readFile(packageJsonPath, 'utf-8');
            const packageJson = JSON.parse(content);
            // Extract metadata
            project.metadata = {
                description: packageJson.description,
                version: packageJson.version,
                author: packageJson.author,
                license: packageJson.license,
                repository: packageJson.repository?.url,
                homepage: packageJson.homepage,
                keywords: packageJson.keywords,
                scripts: packageJson.scripts
            };
            // Extract dependencies
            const deps = packageJson.dependencies || {};
            const devDeps = packageJson.devDependencies || {};
            const peerDeps = packageJson.peerDependencies || {};
            for (const [name, version] of Object.entries(deps)) {
                project.dependencies.push({
                    name,
                    version: version,
                    type: 'production'
                });
            }
            for (const [name, version] of Object.entries(devDeps)) {
                project.dependencies.push({
                    name,
                    version: version,
                    type: 'development'
                });
            }
            for (const [name, version] of Object.entries(peerDeps)) {
                project.dependencies.push({
                    name,
                    version: version,
                    type: 'peer'
                });
            }
        }
        catch (error) {
            this.logger.warn('Failed to parse package.json', error);
        }
    }
    /**
     * Analyze pip dependencies
     */
    async analyzePipDependencies(project) {
        const requirementsPath = path.join(project.rootPath, 'requirements.txt');
        try {
            const content = await fs.readFile(requirementsPath, 'utf-8');
            const lines = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
            for (const line of lines) {
                const match = line.match(/^([a-zA-Z0-9_-]+)([>=<~!]+.*)?$/);
                if (match) {
                    project.dependencies.push({
                        name: match[1],
                        version: match[2] || 'latest',
                        type: 'production'
                    });
                }
            }
        }
        catch (error) {
            this.logger.warn('Failed to parse requirements.txt', error);
        }
    }
    /**
     * Analyze all project files
     */
    async analyzeProjectFiles(project) {
        const allFiles = [
            ...project.structure.sourceFiles,
            ...project.structure.configFiles,
            ...project.structure.testFiles
        ];
        this.logger.info('Analyzing project files', { totalFiles: allFiles.length });
        // Process files in batches to avoid overwhelming the system
        const batchSize = 50;
        for (let i = 0; i < allFiles.length; i += batchSize) {
            const batch = allFiles.slice(i, i + batchSize);
            await Promise.all(batch.map(async (filePath) => {
                try {
                    const fileContext = await this.analyzeFile(filePath);
                    project.files.set(filePath, fileContext);
                }
                catch (error) {
                    this.logger.warn('Failed to analyze file', { filePath, error });
                }
            }));
            // Emit progress
            this.eventEmitter.emit('context:analysis:progress', {
                processed: Math.min(i + batchSize, allFiles.length),
                total: allFiles.length
            });
        }
    }
    /**
     * Analyze individual file
     */
    async analyzeFile(filePath) {
        const stats = await fs.stat(filePath);
        const relativePath = this.currentProject ?
            path.relative(this.currentProject.rootPath, filePath) : filePath;
        const fileContext = {
            path: filePath,
            relativePath,
            language: this.detectLanguage(filePath),
            size: stats.size,
            lastModified: stats.mtime,
            dependencies: [],
            exports: [],
            imports: [],
            functions: [],
            classes: [],
            complexity: 0,
            importance: 0
        };
        // Only read content for reasonably sized files
        if (stats.size < 1024 * 1024) { // 1MB limit
            try {
                fileContext.content = await fs.readFile(filePath, 'utf-8');
                // Analyze code structure
                this.analyzeCodeStructure(fileContext);
                // Calculate importance
                fileContext.importance = this.calculateFileImportance(fileContext);
            }
            catch (error) {
                this.logger.warn('Failed to read file content', { filePath, error });
            }
        }
        return fileContext;
    }
    /**
     * Analyze code structure (imports, exports, functions, classes)
     */
    analyzeCodeStructure(fileContext) {
        if (!fileContext.content) {
            return;
        }
        const content = fileContext.content;
        const language = fileContext.language;
        // Analyze based on language
        if (language === 'JavaScript' || language === 'TypeScript') {
            this.analyzeJavaScriptStructure(fileContext, content);
        }
        else if (language === 'Python') {
            this.analyzePythonStructure(fileContext, content);
        }
        // Add other languages as needed
        // Calculate complexity (simple line-based metric)
        fileContext.complexity = this.calculateComplexity(content);
    }
    /**
     * Analyze JavaScript/TypeScript structure
     */
    analyzeJavaScriptStructure(fileContext, content) {
        // Extract imports
        const importRegex = /import\s+.*?\s+from\s+['"`]([^'"`]+)['"`]/g;
        let match;
        while ((match = importRegex.exec(content)) !== null) {
            fileContext.imports.push(match[1]);
        }
        // Extract exports
        const exportRegex = /export\s+(?:default\s+)?(?:class|function|const|let|var)\s+(\w+)/g;
        while ((match = exportRegex.exec(content)) !== null) {
            fileContext.exports.push(match[1]);
        }
        // Extract functions
        const functionRegex = /(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?\(|(\w+)\s*:\s*(?:async\s+)?\()/g;
        while ((match = functionRegex.exec(content)) !== null) {
            const funcName = match[1] || match[2] || match[3];
            if (funcName) {
                fileContext.functions.push(funcName);
            }
        }
        // Extract classes
        const classRegex = /class\s+(\w+)/g;
        while ((match = classRegex.exec(content)) !== null) {
            fileContext.classes.push(match[1]);
        }
    }
    /**
     * Analyze Python structure
     */
    analyzePythonStructure(fileContext, content) {
        // Extract imports
        const importRegex = /(?:from\s+(\S+)\s+import|import\s+(\S+))/g;
        let match;
        while ((match = importRegex.exec(content)) !== null) {
            const module = match[1] || match[2];
            if (module) {
                fileContext.imports.push(module);
            }
        }
        // Extract functions
        const functionRegex = /def\s+(\w+)\s*\(/g;
        while ((match = functionRegex.exec(content)) !== null) {
            fileContext.functions.push(match[1]);
        }
        // Extract classes
        const classRegex = /class\s+(\w+)/g;
        while ((match = classRegex.exec(content)) !== null) {
            fileContext.classes.push(match[1]);
        }
    }
    /**
     * Calculate file complexity (simple metric)
     */
    calculateComplexity(content) {
        const lines = content.split('\n');
        let complexity = 0;
        for (const line of lines) {
            const trimmed = line.trim();
            // Count control structures
            if (trimmed.match(/\b(if|else|for|while|switch|case|try|catch|finally)\b/)) {
                complexity += 1;
            }
            // Count function definitions
            if (trimmed.match(/\b(function|def|class)\b/)) {
                complexity += 2;
            }
        }
        return complexity;
    }
    /**
     * Calculate file importance based on various factors
     */
    calculateFileImportance(fileContext) {
        let importance = 0;
        // Entry points are very important
        if (this.currentProject?.structure.entryPoints.includes(fileContext.path)) {
            importance += 0.5;
        }
        // Config files are important
        if (this.currentProject?.structure.configFiles.includes(fileContext.path)) {
            importance += 0.3;
        }
        // Files with many exports are important
        if (fileContext.exports && fileContext.exports.length > 5) {
            importance += 0.2;
        }
        // Files with many functions/classes are important
        const totalDefinitions = (fileContext.functions?.length || 0) + (fileContext.classes?.length || 0);
        if (totalDefinitions > 10) {
            importance += 0.2;
        }
        // Complex files are important
        if (fileContext.complexity && fileContext.complexity > 20) {
            importance += 0.1;
        }
        // Large files might be important
        if (fileContext.size > 10000) {
            importance += 0.1;
        }
        return Math.min(importance, 1.0);
    }
    /**
     * Calculate project metrics
     */
    calculateProjectMetrics(project) {
        project.totalFiles = project.files.size;
        project.totalLinesOfCode = 0;
        for (const fileContext of project.files.values()) {
            if (fileContext.content) {
                project.totalLinesOfCode += fileContext.content.split('\n').length;
            }
        }
    }
    /**
     * Generate context chunks based on query
     */
    async generateContextChunks(query) {
        if (!this.currentProject) {
            return [];
        }
        const chunks = [];
        const maxTokens = query.maxTokens || 8000;
        const includeTypes = query.includeTypes || ['file', 'summary'];
        let currentTokens = 0;
        // Always include project summary if requested
        if (includeTypes.includes('summary')) {
            const summaryChunk = this.getProjectSummary();
            chunks.push(summaryChunk);
            currentTokens += summaryChunk.metadata.tokenCount;
        }
        // Add file chunks based on importance and relevance
        if (includeTypes.includes('file') && currentTokens < maxTokens) {
            const fileChunks = this.selectRelevantFiles(query, maxTokens - currentTokens);
            chunks.push(...fileChunks);
        }
        return chunks;
    }
    /**
     * Select relevant files based on query and importance
     */
    selectRelevantFiles(query, remainingTokens) {
        if (!this.currentProject) {
            return [];
        }
        const chunks = [];
        const files = Array.from(this.currentProject.files.values());
        // Sort files by importance and relevance
        const sortedFiles = files
            .filter(file => {
            // Apply filters
            if (query.excludePaths?.some(exclude => file.path.includes(exclude))) {
                return false;
            }
            if (query.language && file.language !== query.language) {
                return false;
            }
            if (query.importance) {
                const minImportance = this.getMinImportanceThreshold(query.importance);
                if ((file.importance || 0) < minImportance) {
                    return false;
                }
            }
            return true;
        })
            .sort((a, b) => {
            // Sort by importance first, then by relevance to focus areas
            const importanceDiff = (b.importance || 0) - (a.importance || 0);
            if (importanceDiff !== 0) {
                return importanceDiff;
            }
            // If focus areas are specified, prioritize matching files
            if (query.focusAreas?.length) {
                const aRelevance = this.calculateRelevanceScore(a, query.focusAreas);
                const bRelevance = this.calculateRelevanceScore(b, query.focusAreas);
                return bRelevance - aRelevance;
            }
            return 0;
        });
        // Add files until we reach token limit
        let currentTokens = 0;
        for (const file of sortedFiles) {
            if (!file.content) {
                continue;
            }
            const tokenCount = this.estimateTokenCount(file.content);
            if (currentTokens + tokenCount > remainingTokens) {
                break;
            }
            chunks.push({
                id: `file:${file.path}`,
                type: 'file',
                content: file.content,
                metadata: {
                    path: file.path,
                    language: file.language,
                    importance: file.importance || 0,
                    tokenCount,
                    lastUpdated: file.lastModified
                }
            });
            currentTokens += tokenCount;
        }
        return chunks;
    }
    /**
     * Calculate relevance score for focus areas
     */
    calculateRelevanceScore(file, focusAreas) {
        let score = 0;
        for (const area of focusAreas) {
            const lowerArea = area.toLowerCase();
            // Check file path
            if (file.path.toLowerCase().includes(lowerArea)) {
                score += 1;
            }
            // Check file content
            if (file.content?.toLowerCase().includes(lowerArea)) {
                score += 0.5;
            }
            // Check exports/functions
            if (file.exports?.some(exp => exp.toLowerCase().includes(lowerArea))) {
                score += 0.3;
            }
            if (file.functions?.some(func => func.toLowerCase().includes(lowerArea))) {
                score += 0.3;
            }
        }
        return score;
    }
    /**
     * Get minimum importance threshold for query
     */
    getMinImportanceThreshold(importance) {
        switch (importance) {
            case 'critical': return 0.8;
            case 'high': return 0.6;
            case 'medium': return 0.4;
            case 'low': return 0.0;
            default: return 0.0;
        }
    }
    /**
     * Generate project summary
     */
    generateProjectSummary(project) {
        const summary = [
            `Project: ${project.name}`,
            `Type: ${project.type}${project.framework ? ` (${project.framework})` : ''}`,
            `Language: ${project.language}`,
            `Files: ${project.totalFiles}`,
            `Lines of Code: ${project.totalLinesOfCode.toLocaleString()}`,
            ''
        ];
        if (project.metadata.description) {
            summary.push(`Description: ${project.metadata.description}`);
        }
        if (project.structure.entryPoints.length > 0) {
            summary.push(`Entry Points: ${project.structure.entryPoints.map(p => path.basename(p)).join(', ')}`);
        }
        if (project.dependencies.length > 0) {
            const prodDeps = project.dependencies.filter(d => d.type === 'production');
            summary.push(`Dependencies: ${prodDeps.length} production, ${project.dependencies.length - prodDeps.length} development`);
        }
        return summary.join('\n');
    }
    /**
     * Estimate token count for text
     */
    estimateTokenCount(text) {
        // Rough estimation: ~4 characters per token
        return Math.ceil(text.length / 4);
    }
    /**
     * Generate cache key for query
     */
    generateCacheKey(query) {
        return JSON.stringify({
            maxTokens: query.maxTokens,
            includeTypes: query.includeTypes?.sort(),
            excludePaths: query.excludePaths?.sort(),
            focusAreas: query.focusAreas?.sort(),
            language: query.language,
            importance: query.importance
        });
    }
    /**
     * Generate project ID
     */
    generateProjectId(rootPath) {
        return Buffer.from(rootPath).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 16);
    }
    /**
     * Load cached context
     */
    async loadCachedContext(projectId) {
        try {
            const cacheDir = path.join(this.configManager.getExtensionPath(), 'cache');
            const cachePath = path.join(cacheDir, `${projectId}.json`);
            const content = await fs.readFile(cachePath, 'utf-8');
            const data = JSON.parse(content);
            // Convert Map back from JSON
            const project = {
                ...data,
                files: new Map(data.files),
                lastAnalyzed: new Date(data.lastAnalyzed)
            };
            return project;
        }
        catch (error) {
            this.logger.debug('No cached context found', { projectId });
            return undefined;
        }
    }
    /**
     * Save cached context
     */
    async saveCachedContext(project) {
        try {
            const cacheDir = path.join(this.configManager.getExtensionPath(), 'cache');
            await fs.mkdir(cacheDir, { recursive: true });
            const cachePath = path.join(cacheDir, `${project.id}.json`);
            // Convert Map to JSON-serializable format
            const data = {
                ...project,
                files: Array.from(project.files.entries())
            };
            await fs.writeFile(cachePath, JSON.stringify(data, null, 2));
        }
        catch (error) {
            this.logger.warn('Failed to save cached context', error);
        }
    }
    /**
     * Check if cached context is still valid
     */
    isContextValid(context) {
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours
        const age = Date.now() - context.lastAnalyzed.getTime();
        return age < maxAge;
    }
    /**
     * Clear cache entries related to a file
     */
    clearRelatedCache(filePath) {
        const keysToDelete = [];
        for (const key of this.contextCache.keys()) {
            // If the cache key might be affected by this file change, remove it
            if (key.includes(filePath) || key.includes('file')) {
                keysToDelete.push(key);
            }
        }
        for (const key of keysToDelete) {
            this.contextCache.delete(key);
        }
    }
    /**
     * Update project metadata after changes
     */
    updateProjectMetadata() {
        if (!this.currentProject) {
            return;
        }
        this.calculateProjectMetrics(this.currentProject);
        this.currentProject.lastAnalyzed = new Date();
    }
    /**
     * Read file content
     */
    async readFileContent(filePath) {
        try {
            return await fs.readFile(filePath, 'utf-8');
        }
        catch (error) {
            this.logger.warn('Failed to read file content', { filePath, error });
            return '';
        }
    }
    /**
     * Detect programming language from file path
     */
    detectLanguage(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        const languageMap = {
            '.js': 'JavaScript',
            '.jsx': 'JavaScript',
            '.ts': 'TypeScript',
            '.tsx': 'TypeScript',
            '.py': 'Python',
            '.java': 'Java',
            '.kt': 'Kotlin',
            '.swift': 'Swift',
            '.go': 'Go',
            '.rs': 'Rust',
            '.cpp': 'C++',
            '.c': 'C',
            '.cs': 'C#',
            '.php': 'PHP',
            '.rb': 'Ruby',
            '.scala': 'Scala',
            '.clj': 'Clojure',
            '.hs': 'Haskell',
            '.ml': 'OCaml',
            '.fs': 'F#',
            '.dart': 'Dart',
            '.lua': 'Lua',
            '.r': 'R',
            '.m': 'Objective-C',
            '.sh': 'Shell',
            '.ps1': 'PowerShell',
            '.sql': 'SQL',
            '.html': 'HTML',
            '.css': 'CSS',
            '.scss': 'SCSS',
            '.sass': 'Sass',
            '.less': 'Less',
            '.xml': 'XML',
            '.json': 'JSON',
            '.yaml': 'YAML',
            '.yml': 'YAML',
            '.toml': 'TOML',
            '.md': 'Markdown',
            '.tex': 'LaTeX'
        };
        return languageMap[ext] || 'Unknown';
    }
    /**
     * Check if directory should be ignored
     */
    shouldIgnoreDirectory(dirName) {
        const ignoreDirs = [
            'node_modules', '.git', '.svn', '.hg', '.bzr',
            'dist', 'build', 'out', 'target', 'bin', 'obj',
            '.vscode', '.idea', '.vs', '__pycache__', '.pytest_cache',
            'coverage', '.nyc_output', '.next', '.nuxt', '.cache',
            'vendor', 'packages', 'deps', 'tmp', 'temp'
        ];
        return ignoreDirs.includes(dirName) || dirName.startsWith('.');
    }
    /**
     * Check if file is a config file
     */
    isConfigFile(fileName) {
        const configFiles = [
            'package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml',
            'tsconfig.json', 'jsconfig.json', 'babel.config.js', '.babelrc',
            'webpack.config.js', 'vite.config.js', 'rollup.config.js',
            'eslint.config.js', '.eslintrc.js', '.eslintrc.json',
            'prettier.config.js', '.prettierrc', '.prettierrc.json',
            'jest.config.js', 'vitest.config.js', 'cypress.config.js',
            'next.config.js', 'nuxt.config.js', 'vue.config.js',
            'angular.json', 'gatsby-config.js', 'svelte.config.js',
            'requirements.txt', 'pyproject.toml', 'setup.py', 'setup.cfg',
            'Pipfile', 'poetry.lock', 'conda.yaml', 'environment.yml',
            'composer.json', 'composer.lock',
            'pom.xml', 'build.gradle', 'build.gradle.kts',
            'Cargo.toml', 'Cargo.lock',
            'go.mod', 'go.sum',
            'Dockerfile', 'docker-compose.yml', 'docker-compose.yaml',
            '.env', '.env.local', '.env.development', '.env.production',
            'Makefile', 'CMakeLists.txt'
        ];
        return configFiles.includes(fileName) || fileName.startsWith('.') && fileName.includes('config');
    }
    /**
     * Check if file is a test file
     */
    isTestFile(fileName) {
        const testPatterns = [
            /\.test\./,
            /\.spec\./,
            /_test\./,
            /_spec\./,
            /test_.*\.py$/,
            /.*_test\.py$/,
            /.*Test\.java$/,
            /.*Tests\.cs$/
        ];
        return testPatterns.some(pattern => pattern.test(fileName)) ||
            fileName.includes('/test/') ||
            fileName.includes('/tests/') ||
            fileName.includes('/__tests__/');
    }
    /**
     * Check if file is documentation
     */
    isDocumentationFile(fileName) {
        const docFiles = [
            'README.md', 'CHANGELOG.md', 'CONTRIBUTING.md', 'LICENSE',
            'INSTALL.md', 'USAGE.md', 'API.md', 'DOCS.md'
        ];
        const docPatterns = [
            /\.md$/,
            /\.rst$/,
            /\.txt$/,
            /\.adoc$/,
            /\.asciidoc$/
        ];
        return docFiles.includes(fileName) ||
            docPatterns.some(pattern => pattern.test(fileName)) ||
            fileName.includes('/docs/') ||
            fileName.includes('/documentation/');
    }
    /**
     * Check if file is a build file
     */
    isBuildFile(fileName) {
        const buildFiles = [
            'Makefile', 'CMakeLists.txt', 'build.xml', 'build.gradle',
            'gulpfile.js', 'Gruntfile.js', 'webpack.config.js',
            'rollup.config.js', 'vite.config.js'
        ];
        return buildFiles.includes(fileName) ||
            fileName.includes('build') ||
            fileName.includes('deploy');
    }
    /**
     * Check if file is a source file
     */
    isSourceFile(ext) {
        const sourceExts = [
            '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte',
            '.py', '.java', '.kt', '.swift', '.go', '.rs',
            '.cpp', '.c', '.cs', '.php', '.rb', '.scala',
            '.clj', '.hs', '.ml', '.fs', '.dart', '.lua',
            '.r', '.m', '.sh', '.ps1', '.sql'
        ];
        return sourceExts.includes(ext);
    }
    /**
     * Check if file is an entry point
     */
    isEntryPoint(fileName, baseName) {
        const entryPoints = [
            'index', 'main', 'app', 'server', 'client',
            'entry', 'start', 'init', 'bootstrap'
        ];
        return entryPoints.includes(baseName.toLowerCase()) ||
            fileName === 'App.tsx' ||
            fileName === 'App.jsx' ||
            fileName === 'App.vue' ||
            fileName === 'main.py' ||
            fileName === 'app.py' ||
            fileName === 'server.py' ||
            fileName === 'manage.py';
    }
    /**
     * Setup file watcher
     */
    setupFileWatcher() {
        this.fileWatcher = vscode.workspace.createFileSystemWatcher('**/*');
        this.fileWatcher.onDidCreate(async (uri) => {
            if (this.currentProject && uri.fsPath.startsWith(this.currentProject.rootPath)) {
                await this.updateFileContext(uri.fsPath);
            }
        });
        this.fileWatcher.onDidChange(async (uri) => {
            if (this.currentProject && uri.fsPath.startsWith(this.currentProject.rootPath)) {
                await this.updateFileContext(uri.fsPath);
            }
        });
        this.fileWatcher.onDidDelete(async (uri) => {
            if (this.currentProject && uri.fsPath.startsWith(this.currentProject.rootPath)) {
                await this.removeFileContext(uri.fsPath);
            }
        });
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing ContextManager...');
        this.fileWatcher?.dispose();
        this.contextCache.clear();
        this.logger.info('ContextManager disposed');
    }
}
exports.ContextManager = ContextManager;
//# sourceMappingURL=ContextManager.js.map