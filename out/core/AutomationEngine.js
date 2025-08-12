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
exports.AutomationEngine = exports.AutomationTaskStatus = exports.AutomationTaskType = void 0;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const util_1 = require("util");
const Logger_1 = require("../utils/Logger");
const ErrorHandler_1 = require("../utils/ErrorHandler");
const EventEmitter_1 = require("../utils/EventEmitter");
const execAsync = (0, util_1.promisify)(child_process_1.exec);
/**
 * Automation task types
 */
var AutomationTaskType;
(function (AutomationTaskType) {
    AutomationTaskType["PROJECT_ANALYSIS"] = "project-analysis";
    AutomationTaskType["DEPENDENCY_INSTALL"] = "dependency-install";
    AutomationTaskType["BUILD"] = "build";
    AutomationTaskType["TEST"] = "test";
    AutomationTaskType["LINT"] = "lint";
    AutomationTaskType["SECURITY_SCAN"] = "security-scan";
    AutomationTaskType["PERFORMANCE_TEST"] = "performance-test";
    AutomationTaskType["DEPLOYMENT"] = "deployment";
    AutomationTaskType["MONITORING"] = "monitoring";
})(AutomationTaskType || (exports.AutomationTaskType = AutomationTaskType = {}));
/**
 * Automation task status
 */
var AutomationTaskStatus;
(function (AutomationTaskStatus) {
    AutomationTaskStatus["PENDING"] = "pending";
    AutomationTaskStatus["RUNNING"] = "running";
    AutomationTaskStatus["COMPLETED"] = "completed";
    AutomationTaskStatus["FAILED"] = "failed";
    AutomationTaskStatus["CANCELLED"] = "cancelled";
})(AutomationTaskStatus || (exports.AutomationTaskStatus = AutomationTaskStatus = {}));
/**
 * Automation Engine - Handles automatic testing, validation, and project management
 */
class AutomationEngine {
    constructor(aiClientManager, gpt5CodexService, contextManager) {
        this.aiClientManager = aiClientManager;
        this.gpt5CodexService = gpt5CodexService;
        this.contextManager = contextManager;
        this.logger = Logger_1.Logger.getInstance();
        this.eventEmitter = EventEmitter_1.EventEmitter.getInstance();
        this.workflows = new Map();
        this.runningTasks = new Map();
        this.projectAnalysisCache = new Map();
        this.logger.info('AutomationEngine instance created');
        this.initializeDefaultWorkflows();
        this.setupEventListeners();
    }
    /**
     * Initialize default automation workflows
     */
    initializeDefaultWorkflows() {
        // Manus AI Handoff Workflow
        this.registerWorkflow({
            id: 'manus-handoff',
            name: 'Manus AI Project Handoff',
            description: 'Automatically analyze and setup projects from Manus AI',
            triggers: ['project-opened', 'git-clone'],
            enabled: true,
            tasks: [
                {
                    id: 'analyze-project',
                    type: AutomationTaskType.PROJECT_ANALYSIS,
                    name: 'Analyze Project Structure',
                    description: 'Analyze project type, framework, and dependencies',
                    dependencies: [],
                    timeout: 30000,
                    retries: 2,
                    status: AutomationTaskStatus.PENDING
                },
                {
                    id: 'install-dependencies',
                    type: AutomationTaskType.DEPENDENCY_INSTALL,
                    name: 'Install Dependencies',
                    description: 'Install project dependencies',
                    dependencies: ['analyze-project'],
                    timeout: 300000,
                    retries: 3,
                    status: AutomationTaskStatus.PENDING
                },
                {
                    id: 'initial-build',
                    type: AutomationTaskType.BUILD,
                    name: 'Initial Build',
                    description: 'Perform initial project build',
                    dependencies: ['install-dependencies'],
                    timeout: 180000,
                    retries: 2,
                    status: AutomationTaskStatus.PENDING
                },
                {
                    id: 'run-tests',
                    type: AutomationTaskType.TEST,
                    name: 'Run Tests',
                    description: 'Execute project test suite',
                    dependencies: ['initial-build'],
                    timeout: 120000,
                    retries: 2,
                    status: AutomationTaskStatus.PENDING
                },
                {
                    id: 'security-scan',
                    type: AutomationTaskType.SECURITY_SCAN,
                    name: 'Security Scan',
                    description: 'Scan for security vulnerabilities',
                    dependencies: ['install-dependencies'],
                    timeout: 60000,
                    retries: 1,
                    status: AutomationTaskStatus.PENDING
                }
            ]
        });
        // Continuous Validation Workflow
        this.registerWorkflow({
            id: 'continuous-validation',
            name: 'Continuous Validation',
            description: 'Continuously validate code changes',
            triggers: ['file-saved', 'git-commit'],
            enabled: true,
            tasks: [
                {
                    id: 'lint-code',
                    type: AutomationTaskType.LINT,
                    name: 'Lint Code',
                    description: 'Check code quality and style',
                    dependencies: [],
                    timeout: 30000,
                    retries: 1,
                    status: AutomationTaskStatus.PENDING
                },
                {
                    id: 'run-unit-tests',
                    type: AutomationTaskType.TEST,
                    name: 'Run Unit Tests',
                    description: 'Execute unit tests',
                    dependencies: [],
                    timeout: 60000,
                    retries: 2,
                    status: AutomationTaskStatus.PENDING
                },
                {
                    id: 'type-check',
                    type: AutomationTaskType.BUILD,
                    name: 'Type Check',
                    description: 'Perform TypeScript type checking',
                    dependencies: [],
                    timeout: 30000,
                    retries: 1,
                    status: AutomationTaskStatus.PENDING
                }
            ]
        });
        this.logger.info('Default automation workflows initialized');
    }
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Listen for workspace changes
        vscode.workspace.onDidChangeWorkspaceFolders(async (event) => {
            for (const folder of event.added) {
                await this.triggerWorkflow('project-opened', { workspaceFolder: folder });
            }
        });
        // Listen for file saves
        vscode.workspace.onDidSaveTextDocument(async (document) => {
            await this.triggerWorkflow('file-saved', { document });
        });
        this.logger.debug('Event listeners setup completed');
    }
    /**
     * Register a workflow
     */
    registerWorkflow(workflow) {
        this.workflows.set(workflow.id, workflow);
        this.logger.debug('Workflow registered', { workflowId: workflow.id, name: workflow.name });
    }
    /**
     * Get all workflows
     */
    getWorkflows() {
        return Array.from(this.workflows.values());
    }
    /**
     * Get workflow by ID
     */
    getWorkflow(id) {
        return this.workflows.get(id);
    }
    /**
     * Trigger workflow execution
     */
    async triggerWorkflow(trigger, context) {
        const matchingWorkflows = Array.from(this.workflows.values())
            .filter(workflow => workflow.enabled && workflow.triggers.includes(trigger));
        for (const workflow of matchingWorkflows) {
            this.logger.info('Triggering workflow', { workflowId: workflow.id, trigger });
            try {
                await this.executeWorkflow(workflow.id, context);
            }
            catch (error) {
                this.logger.error('Workflow execution failed', error);
            }
        }
    }
    /**
     * Execute a workflow
     */
    async executeWorkflow(workflowId, context) {
        const workflow = this.workflows.get(workflowId);
        if (!workflow) {
            throw new Error(`Workflow '${workflowId}' not found`);
        }
        this.logger.info('Executing workflow', { workflowId, name: workflow.name });
        try {
            // Reset task statuses
            workflow.tasks.forEach(task => {
                task.status = AutomationTaskStatus.PENDING;
                task.startTime = undefined;
                task.endTime = undefined;
                task.output = undefined;
                task.error = undefined;
            });
            // Execute tasks in dependency order
            await this.executeTasks(workflow.tasks, context);
            this.logger.info('Workflow completed successfully', { workflowId });
            this.eventEmitter.emit('workflow-completed', { workflowId, workflow });
        }
        catch (error) {
            this.logger.error('Workflow execution failed', error);
            this.eventEmitter.emit('workflow-failed', { workflowId, workflow, error });
            throw error;
        }
    }
    /**
     * Execute tasks in dependency order
     */
    async executeTasks(tasks, context) {
        const taskMap = new Map(tasks.map(task => [task.id, task]));
        const completed = new Set();
        const inProgress = new Set();
        const executeTask = async (task) => {
            if (completed.has(task.id) || inProgress.has(task.id)) {
                return;
            }
            // Wait for dependencies
            for (const depId of task.dependencies) {
                const depTask = taskMap.get(depId);
                if (depTask && !completed.has(depId)) {
                    await executeTask(depTask);
                }
            }
            inProgress.add(task.id);
            try {
                await this.executeTask(task, context);
                completed.add(task.id);
            }
            finally {
                inProgress.delete(task.id);
            }
        };
        // Execute all tasks
        await Promise.all(tasks.map(task => executeTask(task)));
    }
    /**
     * Execute a single task
     */
    async executeTask(task, context) {
        this.logger.info('Executing task', { taskId: task.id, type: task.type });
        task.status = AutomationTaskStatus.RUNNING;
        task.startTime = new Date();
        try {
            let result;
            switch (task.type) {
                case AutomationTaskType.PROJECT_ANALYSIS:
                    result = await this.analyzeProject(context);
                    break;
                case AutomationTaskType.DEPENDENCY_INSTALL:
                    result = await this.installDependencies(context);
                    break;
                case AutomationTaskType.BUILD:
                    result = await this.buildProject(task, context);
                    break;
                case AutomationTaskType.TEST:
                    result = await this.runTests(task, context);
                    break;
                case AutomationTaskType.LINT:
                    result = await this.lintCode(context);
                    break;
                case AutomationTaskType.SECURITY_SCAN:
                    result = await this.securityScan(context);
                    break;
                case AutomationTaskType.PERFORMANCE_TEST:
                    result = await this.performanceTest(context);
                    break;
                default:
                    if (task.command) {
                        result = await this.executeCommand(task.command, context);
                    }
                    else if (task.script) {
                        result = await this.executeScript(task.script, context);
                    }
                    else {
                        throw new Error(`Unknown task type: ${task.type}`);
                    }
            }
            task.status = AutomationTaskStatus.COMPLETED;
            task.output = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
            task.endTime = new Date();
            this.logger.info('Task completed successfully', {
                taskId: task.id,
                duration: task.endTime.getTime() - task.startTime.getTime()
            });
        }
        catch (error) {
            task.status = AutomationTaskStatus.FAILED;
            task.error = error instanceof Error ? error.message : String(error);
            task.endTime = new Date();
            this.logger.error('Task execution failed', error);
            // Retry if configured
            if (task.retries > 0) {
                task.retries--;
                task.status = AutomationTaskStatus.PENDING;
                await this.executeTask(task, context);
            }
            else {
                throw error;
            }
        }
    }
    /**
     * Analyze project structure and configuration
     */
    async analyzeProject(context) {
        const workspaceFolder = context?.workspaceFolder || vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder available for analysis');
        }
        const projectPath = workspaceFolder.uri.fsPath;
        const cacheKey = projectPath;
        // Check cache
        if (this.projectAnalysisCache.has(cacheKey)) {
            return this.projectAnalysisCache.get(cacheKey);
        }
        this.logger.info('Analyzing project', { projectPath });
        const analysis = {
            projectType: 'unknown',
            framework: 'unknown',
            language: 'unknown',
            packageManager: 'unknown',
            buildTool: 'unknown',
            testFramework: 'unknown',
            dependencies: [],
            scripts: {},
            configuration: {},
            recommendations: []
        };
        try {
            // Analyze package.json
            const packageJsonPath = path.join(projectPath, 'package.json');
            if (fs.existsSync(packageJsonPath)) {
                const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
                analysis.projectType = 'node';
                analysis.packageManager = this.detectPackageManager(projectPath);
                analysis.dependencies = Object.keys({
                    ...packageJson.dependencies,
                    ...packageJson.devDependencies
                });
                analysis.scripts = packageJson.scripts || {};
                // Detect framework
                analysis.framework = this.detectFramework(packageJson);
                // Detect language
                analysis.language = this.detectLanguage(projectPath, packageJson);
                // Detect test framework
                analysis.testFramework = this.detectTestFramework(packageJson);
                // Detect build tool
                analysis.buildTool = this.detectBuildTool(projectPath, packageJson);
            }
            // Analyze Python projects
            const requirementsPath = path.join(projectPath, 'requirements.txt');
            const pyprojectPath = path.join(projectPath, 'pyproject.toml');
            if (fs.existsSync(requirementsPath) || fs.existsSync(pyprojectPath)) {
                analysis.projectType = 'python';
                analysis.language = 'python';
                analysis.packageManager = 'pip';
                if (fs.existsSync(requirementsPath)) {
                    const requirements = fs.readFileSync(requirementsPath, 'utf8');
                    analysis.dependencies = requirements.split('\n')
                        .filter(line => line.trim() && !line.startsWith('#'))
                        .map(line => line.split('==')[0].split('>=')[0].split('<=')[0].trim());
                }
            }
            // Analyze Java projects
            const pomPath = path.join(projectPath, 'pom.xml');
            const gradlePath = path.join(projectPath, 'build.gradle');
            if (fs.existsSync(pomPath) || fs.existsSync(gradlePath)) {
                analysis.projectType = 'java';
                analysis.language = 'java';
                analysis.buildTool = fs.existsSync(pomPath) ? 'maven' : 'gradle';
                analysis.packageManager = analysis.buildTool;
            }
            // Generate AI-powered recommendations
            const recommendations = await this.generateProjectRecommendations(analysis, projectPath);
            analysis.recommendations = recommendations;
            // Cache the result
            this.projectAnalysisCache.set(cacheKey, analysis);
            // Update context manager
            await this.contextManager.updateProjectInfo({
                type: analysis.projectType,
                framework: analysis.framework,
                language: analysis.language,
                dependencies: analysis.dependencies
            });
            this.logger.info('Project analysis completed', {
                projectType: analysis.projectType,
                framework: analysis.framework,
                language: analysis.language
            });
            return analysis;
        }
        catch (error) {
            this.logger.error('Project analysis failed', error);
            throw ErrorHandler_1.ErrorHandler.createAutomationError('Failed to analyze project', 'PROJECT_ANALYSIS_FAILED', { projectPath, error });
        }
    }
    /**
     * Install project dependencies
     */
    async installDependencies(context) {
        const workspaceFolder = context?.workspaceFolder || vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder available');
        }
        const projectPath = workspaceFolder.uri.fsPath;
        const analysis = await this.analyzeProject(context);
        this.logger.info('Installing dependencies', {
            projectPath,
            packageManager: analysis.packageManager
        });
        let command;
        switch (analysis.packageManager) {
            case 'npm':
                command = 'npm install';
                break;
            case 'yarn':
                command = 'yarn install';
                break;
            case 'pnpm':
                command = 'pnpm install';
                break;
            case 'pip':
                command = 'pip install -r requirements.txt';
                break;
            case 'maven':
                command = 'mvn install';
                break;
            case 'gradle':
                command = './gradlew build';
                break;
            default:
                throw new Error(`Unsupported package manager: ${analysis.packageManager}`);
        }
        try {
            const result = await this.executeCommand(command, { cwd: projectPath });
            this.logger.info('Dependencies installed successfully');
            return result;
        }
        catch (error) {
            this.logger.error('Dependency installation failed', error);
            throw ErrorHandler_1.ErrorHandler.createAutomationError('Failed to install dependencies', 'DEPENDENCY_INSTALL_FAILED', { projectPath, command, error });
        }
    }
    /**
     * Build the project
     */
    async buildProject(task, context) {
        const workspaceFolder = context?.workspaceFolder || vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder available');
        }
        const projectPath = workspaceFolder.uri.fsPath;
        const analysis = await this.analyzeProject(context);
        this.logger.info('Building project', { projectPath, buildTool: analysis.buildTool });
        let command;
        // Determine build command
        if (task.command) {
            command = task.command;
        }
        else if (analysis.scripts.build) {
            command = `${analysis.packageManager} run build`;
        }
        else {
            switch (analysis.buildTool) {
                case 'webpack':
                    command = 'npx webpack';
                    break;
                case 'vite':
                    command = 'npx vite build';
                    break;
                case 'tsc':
                    command = 'npx tsc';
                    break;
                case 'maven':
                    command = 'mvn compile';
                    break;
                case 'gradle':
                    command = './gradlew build';
                    break;
                default:
                    if (task.name.includes('Type Check')) {
                        command = 'npx tsc --noEmit';
                    }
                    else {
                        throw new Error(`No build command available for ${analysis.buildTool}`);
                    }
            }
        }
        const startTime = Date.now();
        try {
            const output = await this.executeCommand(command, { cwd: projectPath });
            const duration = Date.now() - startTime;
            const result = {
                success: true,
                duration,
                output,
                artifacts: [],
                warnings: this.extractWarnings(output),
                errors: []
            };
            this.logger.info('Project built successfully', { duration });
            return result;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            const errorOutput = error instanceof Error ? error.message : String(error);
            const result = {
                success: false,
                duration,
                output: errorOutput,
                artifacts: [],
                warnings: this.extractWarnings(errorOutput),
                errors: this.extractErrors(errorOutput)
            };
            this.logger.error('Project build failed', error);
            throw ErrorHandler_1.ErrorHandler.createAutomationError('Failed to build project', 'BUILD_FAILED', { projectPath, command, result });
        }
    }
    /**
     * Run tests
     */
    async runTests(task, context) {
        const workspaceFolder = context?.workspaceFolder || vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder available');
        }
        const projectPath = workspaceFolder.uri.fsPath;
        const analysis = await this.analyzeProject(context);
        this.logger.info('Running tests', { projectPath, testFramework: analysis.testFramework });
        let command;
        // Determine test command
        if (task.command) {
            command = task.command;
        }
        else if (analysis.scripts.test) {
            command = `${analysis.packageManager} test`;
        }
        else {
            switch (analysis.testFramework) {
                case 'jest':
                    command = 'npx jest';
                    break;
                case 'mocha':
                    command = 'npx mocha';
                    break;
                case 'vitest':
                    command = 'npx vitest run';
                    break;
                case 'pytest':
                    command = 'pytest';
                    break;
                case 'junit':
                    command = 'mvn test';
                    break;
                default:
                    if (task.name.includes('Unit')) {
                        command = `${analysis.packageManager} run test:unit`;
                    }
                    else {
                        throw new Error(`No test command available for ${analysis.testFramework}`);
                    }
            }
        }
        const startTime = Date.now();
        try {
            const output = await this.executeCommand(command, { cwd: projectPath });
            const duration = Date.now() - startTime;
            const result = this.parseTestOutput(output, analysis.testFramework, duration);
            this.logger.info('Tests completed', {
                totalTests: result.totalTests,
                passedTests: result.passedTests,
                failedTests: result.failedTests,
                duration
            });
            return result;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            const errorOutput = error instanceof Error ? error.message : String(error);
            // Even if command failed, try to parse test results
            const result = this.parseTestOutput(errorOutput, analysis.testFramework, duration);
            result.success = false;
            this.logger.error('Test execution failed', error);
            if (result.totalTests === 0) {
                throw ErrorHandler_1.ErrorHandler.createAutomationError('Failed to run tests', 'TEST_EXECUTION_FAILED', { projectPath, command, error });
            }
            return result;
        }
    }
    /**
     * Lint code
     */
    async lintCode(context) {
        const workspaceFolder = context?.workspaceFolder || vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder available');
        }
        const projectPath = workspaceFolder.uri.fsPath;
        const analysis = await this.analyzeProject(context);
        this.logger.info('Linting code', { projectPath });
        let command;
        if (analysis.scripts.lint) {
            command = `${analysis.packageManager} run lint`;
        }
        else if (analysis.language === 'typescript' || analysis.language === 'javascript') {
            command = 'npx eslint . --ext .js,.ts,.tsx';
        }
        else if (analysis.language === 'python') {
            command = 'flake8 .';
        }
        else {
            throw new Error(`No linting available for ${analysis.language}`);
        }
        try {
            const result = await this.executeCommand(command, { cwd: projectPath });
            this.logger.info('Code linting completed');
            return result;
        }
        catch (error) {
            this.logger.error('Code linting failed', error);
            throw ErrorHandler_1.ErrorHandler.createAutomationError('Failed to lint code', 'LINT_FAILED', { projectPath, command, error });
        }
    }
    /**
     * Security scan
     */
    async securityScan(context) {
        const workspaceFolder = context?.workspaceFolder || vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder available');
        }
        const projectPath = workspaceFolder.uri.fsPath;
        const analysis = await this.analyzeProject(context);
        this.logger.info('Running security scan', { projectPath });
        let command;
        if (analysis.projectType === 'node') {
            command = 'npm audit';
        }
        else if (analysis.projectType === 'python') {
            command = 'safety check';
        }
        else {
            throw new Error(`No security scan available for ${analysis.projectType}`);
        }
        try {
            const result = await this.executeCommand(command, { cwd: projectPath });
            this.logger.info('Security scan completed');
            return result;
        }
        catch (error) {
            // Security scans often return non-zero exit codes when vulnerabilities are found
            const errorOutput = error instanceof Error ? error.message : String(error);
            this.logger.warn('Security scan found issues', { output: errorOutput });
            return errorOutput;
        }
    }
    /**
     * Performance test
     */
    async performanceTest(context) {
        const workspaceFolder = context?.workspaceFolder || vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder available');
        }
        const projectPath = workspaceFolder.uri.fsPath;
        const analysis = await this.analyzeProject(context);
        this.logger.info('Running performance test', { projectPath });
        // Use AI to generate performance test if none exists
        const performanceTestCode = await this.gpt5CodexService.generateCode({
            prompt: `Generate performance test for ${analysis.framework} application`,
            language: analysis.language,
            context: `Project type: ${analysis.projectType}, Framework: ${analysis.framework}`,
            includeDocumentation: true
        });
        // Save and execute the generated test
        const testPath = path.join(projectPath, 'performance-test.js');
        fs.writeFileSync(testPath, performanceTestCode.code);
        try {
            const result = await this.executeCommand(`node ${testPath}`, { cwd: projectPath });
            this.logger.info('Performance test completed');
            return result;
        }
        catch (error) {
            this.logger.error('Performance test failed', error);
            throw ErrorHandler_1.ErrorHandler.createAutomationError('Failed to run performance test', 'PERFORMANCE_TEST_FAILED', { projectPath, error });
        }
        finally {
            // Clean up generated test file
            if (fs.existsSync(testPath)) {
                fs.unlinkSync(testPath);
            }
        }
    }
    /**
     * Execute shell command
     */
    async executeCommand(command, options) {
        this.logger.debug('Executing command', { command, options });
        try {
            const { stdout, stderr } = await execAsync(command, {
                timeout: 300000,
                ...options
            });
            const output = stdout + (stderr ? `\nSTDERR:\n${stderr}` : '');
            this.logger.debug('Command executed successfully', { command, outputLength: output.length });
            return output;
        }
        catch (error) {
            this.logger.error('Command execution failed', { command, error });
            throw error;
        }
    }
    /**
     * Execute script
     */
    async executeScript(script, context) {
        // TODO: Implement script execution
        throw new Error('Script execution not yet implemented');
    }
    /**
     * Detect package manager
     */
    detectPackageManager(projectPath) {
        if (fs.existsSync(path.join(projectPath, 'yarn.lock'))) {
            return 'yarn';
        }
        if (fs.existsSync(path.join(projectPath, 'pnpm-lock.yaml'))) {
            return 'pnpm';
        }
        if (fs.existsSync(path.join(projectPath, 'package-lock.json'))) {
            return 'npm';
        }
        return 'npm'; // default
    }
    /**
     * Detect framework
     */
    detectFramework(packageJson) {
        const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
        if (deps.react)
            return 'react';
        if (deps.vue)
            return 'vue';
        if (deps.angular || deps['@angular/core'])
            return 'angular';
        if (deps.svelte)
            return 'svelte';
        if (deps.next)
            return 'nextjs';
        if (deps.nuxt)
            return 'nuxtjs';
        if (deps.express)
            return 'express';
        if (deps.fastify)
            return 'fastify';
        if (deps.nestjs || deps['@nestjs/core'])
            return 'nestjs';
        return 'unknown';
    }
    /**
     * Detect language
     */
    detectLanguage(projectPath, packageJson) {
        const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
        if (deps.typescript || fs.existsSync(path.join(projectPath, 'tsconfig.json'))) {
            return 'typescript';
        }
        return 'javascript';
    }
    /**
     * Detect test framework
     */
    detectTestFramework(packageJson) {
        const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
        if (deps.jest)
            return 'jest';
        if (deps.mocha)
            return 'mocha';
        if (deps.vitest)
            return 'vitest';
        if (deps.cypress)
            return 'cypress';
        if (deps.playwright)
            return 'playwright';
        return 'unknown';
    }
    /**
     * Detect build tool
     */
    detectBuildTool(projectPath, packageJson) {
        const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
        if (deps.webpack || fs.existsSync(path.join(projectPath, 'webpack.config.js'))) {
            return 'webpack';
        }
        if (deps.vite || fs.existsSync(path.join(projectPath, 'vite.config.js'))) {
            return 'vite';
        }
        if (deps.typescript || fs.existsSync(path.join(projectPath, 'tsconfig.json'))) {
            return 'tsc';
        }
        return 'unknown';
    }
    /**
     * Generate AI-powered project recommendations
     */
    async generateProjectRecommendations(analysis, projectPath) {
        try {
            const prompt = `Analyze this project and provide recommendations for improvement:

Project Type: ${analysis.projectType}
Framework: ${analysis.framework}
Language: ${analysis.language}
Package Manager: ${analysis.packageManager}
Dependencies: ${analysis.dependencies.slice(0, 20).join(', ')}
Scripts: ${Object.keys(analysis.scripts).join(', ')}

Provide 5-7 specific, actionable recommendations for:
1. Performance optimization
2. Security improvements
3. Code quality enhancements
4. Testing improvements
5. Development workflow optimization
6. Dependency management
7. Build optimization

Format as a simple list of recommendations.`;
            const response = await this.aiClientManager.requestGPT([
                { role: 'user', content: prompt }
            ], { temperature: 0.3, maxTokens: 1000 });
            return response.content
                .split('\n')
                .filter(line => line.trim() && (line.includes('-') || line.includes('•') || /^\d+\./.test(line)))
                .map(line => line.replace(/^[-•\d.]\s*/, '').trim())
                .filter(rec => rec.length > 10);
        }
        catch (error) {
            this.logger.error('Failed to generate recommendations', error);
            return [
                'Consider adding automated testing',
                'Implement code linting and formatting',
                'Add security scanning to CI/CD pipeline',
                'Optimize bundle size and performance',
                'Update dependencies regularly'
            ];
        }
    }
    /**
     * Parse test output
     */
    parseTestOutput(output, testFramework, duration) {
        const result = {
            success: true,
            totalTests: 0,
            passedTests: 0,
            failedTests: 0,
            duration,
            output,
            failures: []
        };
        try {
            switch (testFramework) {
                case 'jest':
                    this.parseJestOutput(output, result);
                    break;
                case 'mocha':
                    this.parseMochaOutput(output, result);
                    break;
                case 'pytest':
                    this.parsePytestOutput(output, result);
                    break;
                default:
                    // Generic parsing
                    this.parseGenericTestOutput(output, result);
            }
        }
        catch (error) {
            this.logger.error('Failed to parse test output', error);
        }
        result.success = result.failedTests === 0;
        return result;
    }
    /**
     * Parse Jest test output
     */
    parseJestOutput(output, result) {
        const testMatch = output.match(/Tests:\s+(\d+)\s+failed,\s+(\d+)\s+passed,\s+(\d+)\s+total/);
        if (testMatch) {
            result.failedTests = parseInt(testMatch[1]);
            result.passedTests = parseInt(testMatch[2]);
            result.totalTests = parseInt(testMatch[3]);
        }
        const coverageMatch = output.match(/All files\s+\|\s+([\d.]+)/);
        if (coverageMatch) {
            result.coverage = parseFloat(coverageMatch[1]);
        }
    }
    /**
     * Parse Mocha test output
     */
    parseMochaOutput(output, result) {
        const passMatch = output.match(/(\d+)\s+passing/);
        const failMatch = output.match(/(\d+)\s+failing/);
        if (passMatch)
            result.passedTests = parseInt(passMatch[1]);
        if (failMatch)
            result.failedTests = parseInt(failMatch[1]);
        result.totalTests = result.passedTests + result.failedTests;
    }
    /**
     * Parse pytest output
     */
    parsePytestOutput(output, result) {
        const summaryMatch = output.match(/=+\s+(\d+)\s+failed,\s+(\d+)\s+passed/);
        if (summaryMatch) {
            result.failedTests = parseInt(summaryMatch[1]);
            result.passedTests = parseInt(summaryMatch[2]);
            result.totalTests = result.failedTests + result.passedTests;
        }
    }
    /**
     * Parse generic test output
     */
    parseGenericTestOutput(output, result) {
        // Try to extract numbers from common patterns
        const patterns = [
            /(\d+)\s+tests?\s+passed/i,
            /(\d+)\s+tests?\s+failed/i,
            /(\d+)\s+total\s+tests?/i
        ];
        for (const pattern of patterns) {
            const match = output.match(pattern);
            if (match) {
                const count = parseInt(match[1]);
                if (pattern.source.includes('passed')) {
                    result.passedTests = count;
                }
                else if (pattern.source.includes('failed')) {
                    result.failedTests = count;
                }
                else if (pattern.source.includes('total')) {
                    result.totalTests = count;
                }
            }
        }
        if (result.totalTests === 0) {
            result.totalTests = result.passedTests + result.failedTests;
        }
    }
    /**
     * Extract warnings from output
     */
    extractWarnings(output) {
        const warnings = [];
        const lines = output.split('\n');
        for (const line of lines) {
            if (line.toLowerCase().includes('warning') || line.toLowerCase().includes('warn')) {
                warnings.push(line.trim());
            }
        }
        return warnings;
    }
    /**
     * Extract errors from output
     */
    extractErrors(output) {
        const errors = [];
        const lines = output.split('\n');
        for (const line of lines) {
            if (line.toLowerCase().includes('error') || line.toLowerCase().includes('failed')) {
                errors.push(line.trim());
            }
        }
        return errors;
    }
    /**
     * Dispose of resources
     */
    dispose() {
        this.logger.info('Disposing AutomationEngine...');
        // Cancel running tasks
        for (const [taskId, promise] of this.runningTasks) {
            this.logger.debug('Cancelling running task', { taskId });
            // Note: We can't actually cancel promises, but we can ignore their results
        }
        this.runningTasks.clear();
        this.workflows.clear();
        this.projectAnalysisCache.clear();
        this.logger.info('AutomationEngine disposed');
    }
}
exports.AutomationEngine = AutomationEngine;
//# sourceMappingURL=AutomationEngine.js.map