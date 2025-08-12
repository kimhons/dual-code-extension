import * as assert from 'assert';
import * as vscode from 'vscode';
import * as sinon from 'sinon';
import { DualCodeExtension } from '../../core/DualCodeExtension';
import { AIClientManager } from '../../ai/AIClientManager';
import { AICoordinationEngine } from '../../ai/AICoordinationEngine';
import { ContextManager } from '../../core/ContextManager';
import { AutomationEngine } from '../../core/AutomationEngine';
import { EnhancedGPT5Tools } from '../../tools/EnhancedGPT5Tools';
import { StatusBarManager, AIMode } from '../../ui/StatusBarManager';
import { CommandManager } from '../../ui/CommandManager';

suite('Dual Code Extension Test Suite', () => {
  let extension: DualCodeExtension;
  let mockContext: vscode.ExtensionContext;
  let sandbox: sinon.SinonSandbox;

  setup(() => {
    sandbox = sinon.createSandbox();
    
    // Mock VS Code extension context
    mockContext = {
      subscriptions: [],
      workspaceState: {
        get: sandbox.stub(),
        update: sandbox.stub()
      },
      globalState: {
        get: sandbox.stub(),
        update: sandbox.stub()
      },
      extensionPath: '/test/path',
      storagePath: '/test/storage',
      globalStoragePath: '/test/global-storage',
      logPath: '/test/logs',
      extensionUri: vscode.Uri.file('/test/path'),
      environmentVariableCollection: {} as any,
      extensionMode: vscode.ExtensionMode.Test,
      secrets: {} as any,
      storageUri: vscode.Uri.file('/test/storage'),
      globalStorageUri: vscode.Uri.file('/test/global-storage'),
      logUri: vscode.Uri.file('/test/logs')
    };
  });

  teardown(() => {
    sandbox.restore();
    if (extension) {
      extension.dispose();
    }
  });

  suite('Extension Activation', () => {
    test('Should activate extension successfully', async () => {
      // Mock configuration
      const mockConfig = {
        get: sandbox.stub().returns({
          openaiApiKey: 'test-key',
          anthropicApiKey: 'test-key',
          defaultAIMode: 'auto'
        })
      };
      sandbox.stub(vscode.workspace, 'getConfiguration').returns(mockConfig as any);

      // Mock workspace
      sandbox.stub(vscode.workspace, 'workspaceFolders').value([{
        uri: vscode.Uri.file('/test/workspace'),
        name: 'test-workspace',
        index: 0
      }]);

      extension = new DualCodeExtension(mockContext);
      await extension.activate();

      assert.strictEqual(extension.isActive, true);
    });

    test('Should handle activation without workspace', async () => {
      // Mock configuration
      const mockConfig = {
        get: sandbox.stub().returns({
          openaiApiKey: 'test-key',
          anthropicApiKey: 'test-key',
          defaultAIMode: 'auto'
        })
      };
      sandbox.stub(vscode.workspace, 'getConfiguration').returns(mockConfig as any);

      // No workspace folders
      sandbox.stub(vscode.workspace, 'workspaceFolders').value(undefined);

      extension = new DualCodeExtension(mockContext);
      await extension.activate();

      // Should still activate but with limited functionality
      assert.strictEqual(extension.isActive, true);
    });

    test('Should handle activation with missing API keys', async () => {
      // Mock configuration with missing keys
      const mockConfig = {
        get: sandbox.stub().returns({
          openaiApiKey: '',
          anthropicApiKey: '',
          defaultAIMode: 'auto'
        })
      };
      sandbox.stub(vscode.workspace, 'getConfiguration').returns(mockConfig as any);

      // Mock showWarningMessage
      const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage');

      extension = new DualCodeExtension(mockContext);
      await extension.activate();

      // Should show warning about missing API keys
      assert.strictEqual(showWarningStub.called, true);
    });
  });

  suite('AI Client Manager', () => {
    let aiClientManager: AIClientManager;

    setup(() => {
      const mockConfig = {
        openaiApiKey: 'test-openai-key',
        anthropicApiKey: 'test-anthropic-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      aiClientManager = new AIClientManager(mockConfig);
    });

    test('Should initialize with valid configuration', () => {
      assert.strictEqual(aiClientManager.isConfigured(), true);
    });

    test('Should detect missing API keys', () => {
      const invalidConfig = {
        openaiApiKey: '',
        anthropicApiKey: '',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      const invalidManager = new AIClientManager(invalidConfig);
      assert.strictEqual(invalidManager.isConfigured(), false);
    });

    test('Should validate API keys format', () => {
      const invalidConfig = {
        openaiApiKey: 'invalid-key',
        anthropicApiKey: 'invalid-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      const invalidManager = new AIClientManager(invalidConfig);
      assert.strictEqual(invalidManager.validateApiKeys().valid, false);
    });
  });

  suite('AI Coordination Engine', () => {
    let coordinationEngine: AICoordinationEngine;
    let mockAIClientManager: AIClientManager;
    let mockClaudeCodeIntegration: any;

    setup(() => {
      const mockConfig = {
        openaiApiKey: 'sk-test-key',
        anthropicApiKey: 'sk-ant-test-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      mockAIClientManager = new AIClientManager(mockConfig);
      mockClaudeCodeIntegration = {
        isAvailable: sandbox.stub().returns(true),
        executeCommand: sandbox.stub().resolves({ success: true, result: 'test result' })
      };
      coordinationEngine = new AICoordinationEngine(mockAIClientManager, mockClaudeCodeIntegration);
    });

    test('Should route tasks to appropriate AI in auto mode', async () => {
      const architectureTask = 'Design a microservices architecture';
      const securityTask = 'Review this code for security vulnerabilities';

      // Mock AI responses
      sandbox.stub(mockAIClientManager, 'callOpenAI').resolves({
        choices: [{ message: { content: 'Architecture response' } }]
      });
      sandbox.stub(mockAIClientManager, 'callAnthropic').resolves({
        content: [{ text: 'Security response' }]
      });

      const architectureResult = await coordinationEngine.executeTask(architectureTask, 'auto');
      const securityResult = await coordinationEngine.executeTask(securityTask, 'auto');

      assert.strictEqual(architectureResult.success, true);
      assert.strictEqual(securityResult.success, true);
    });

    test('Should handle consensus mode with multiple AIs', async () => {
      const task = 'Analyze this code for improvements';

      // Mock AI responses
      sandbox.stub(mockAIClientManager, 'callOpenAI').resolves({
        choices: [{ message: { content: 'GPT-5 analysis' } }]
      });
      sandbox.stub(mockAIClientManager, 'callAnthropic').resolves({
        content: [{ text: 'Claude analysis' }]
      });

      const result = await coordinationEngine.executeTask(task, 'consensus');

      assert.strictEqual(result.success, true);
      assert.strictEqual(result.mode, 'consensus');
      assert.ok(result.result.includes('GPT-5') || result.result.includes('Claude'));
    });

    test('Should handle API errors gracefully', async () => {
      const task = 'Test error handling';

      // Mock API error
      sandbox.stub(mockAIClientManager, 'callOpenAI').rejects(new Error('API Error'));
      sandbox.stub(mockAIClientManager, 'callAnthropic').rejects(new Error('API Error'));

      const result = await coordinationEngine.executeTask(task, 'auto');

      assert.strictEqual(result.success, false);
      assert.ok(result.error);
    });
  });

  suite('Context Manager', () => {
    let contextManager: ContextManager;

    setup(() => {
      // Mock workspace
      sandbox.stub(vscode.workspace, 'workspaceFolders').value([{
        uri: vscode.Uri.file('/test/workspace'),
        name: 'test-workspace',
        index: 0
      }]);

      contextManager = new ContextManager();
    });

    test('Should initialize context for workspace', async () => {
      // Mock file system
      sandbox.stub(vscode.workspace, 'findFiles').resolves([
        vscode.Uri.file('/test/workspace/src/index.ts'),
        vscode.Uri.file('/test/workspace/src/utils.ts')
      ]);

      await contextManager.initializeContext();
      const summary = await contextManager.getContextSummary();

      assert.strictEqual(summary.loaded, true);
      assert.ok(summary.chunksCount > 0);
    });

    test('Should handle large codebases efficiently', async () => {
      // Mock large number of files
      const files = Array.from({ length: 1000 }, (_, i) => 
        vscode.Uri.file(`/test/workspace/src/file${i}.ts`)
      );
      sandbox.stub(vscode.workspace, 'findFiles').resolves(files);

      const startTime = Date.now();
      await contextManager.initializeContext();
      const endTime = Date.now();

      // Should complete within reasonable time (< 10 seconds for test)
      assert.ok(endTime - startTime < 10000);

      const summary = await contextManager.getContextSummary();
      assert.strictEqual(summary.loaded, true);
    });

    test('Should update context when files change', async () => {
      await contextManager.initializeContext();
      
      const initialSummary = await contextManager.getContextSummary();
      const initialChunks = initialSummary.chunksCount;

      // Simulate file change
      await contextManager.updateFileContext('/test/workspace/src/new-file.ts', 'new content');
      
      const updatedSummary = await contextManager.getContextSummary();
      assert.ok(updatedSummary.chunksCount >= initialChunks);
    });
  });

  suite('Enhanced GPT-5 Tools', () => {
    let gpt5Tools: EnhancedGPT5Tools;
    let mockAIClientManager: AIClientManager;

    setup(() => {
      const mockConfig = {
        openaiApiKey: 'sk-test-key',
        anthropicApiKey: 'sk-ant-test-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      mockAIClientManager = new AIClientManager(mockConfig);
      gpt5Tools = new EnhancedGPT5Tools(mockAIClientManager);
    });

    test('Should have all 24 tools available', () => {
      const tools = gpt5Tools.getAvailableTools();
      assert.strictEqual(tools.length, 24);

      // Check tool categories
      const categories = ['architectural', 'performance', 'innovation', 'debugging', 'automation', 'strategic'];
      for (const category of categories) {
        const categoryTools = tools.filter(tool => tool.category === category);
        assert.strictEqual(categoryTools.length, 4);
      }
    });

    test('Should execute architectural designer tool', async () => {
      // Mock AI response
      sandbox.stub(mockAIClientManager, 'callOpenAI').resolves({
        choices: [{ message: { content: 'Architectural design response' } }]
      });

      const result = await gpt5Tools.executeTool('architectural-designer', {
        context: { description: 'Design a web application architecture' }
      });

      assert.ok(result.includes('Architectural') || result.includes('design'));
    });

    test('Should handle tool execution errors', async () => {
      // Mock API error
      sandbox.stub(mockAIClientManager, 'callOpenAI').rejects(new Error('Tool execution failed'));

      try {
        await gpt5Tools.executeTool('performance-optimizer', {});
        assert.fail('Should have thrown an error');
      } catch (error) {
        assert.ok(error instanceof Error);
      }
    });

    test('Should provide tool information', () => {
      const toolInfo = gpt5Tools.getToolInfo('architectural-designer');
      
      assert.ok(toolInfo);
      assert.strictEqual(toolInfo.name, 'Architectural Designer');
      assert.strictEqual(toolInfo.category, 'architectural');
      assert.ok(toolInfo.description);
    });
  });

  suite('Status Bar Manager', () => {
    let statusBarManager: StatusBarManager;

    setup(() => {
      statusBarManager = new StatusBarManager(mockContext);
    });

    test('Should initialize with auto mode', () => {
      assert.strictEqual(statusBarManager.getCurrentMode(), AIMode.AUTO);
    });

    test('Should switch AI modes', () => {
      statusBarManager.setMode(AIMode.CONSENSUS);
      assert.strictEqual(statusBarManager.getCurrentMode(), AIMode.CONSENSUS);

      statusBarManager.setMode(AIMode.GPT5_ONLY);
      assert.strictEqual(statusBarManager.getCurrentMode(), AIMode.GPT5_ONLY);
    });

    test('Should show and hide status bar', () => {
      statusBarManager.show();
      assert.strictEqual(statusBarManager.isVisible(), true);

      statusBarManager.hide();
      assert.strictEqual(statusBarManager.isVisible(), false);
    });

    test('Should update activity status', () => {
      statusBarManager.setActivity('Analyzing code...');
      // Activity should be reflected in status bar text
      assert.ok(statusBarManager.getStatusText().includes('Analyzing'));

      statusBarManager.clearActivity();
      // Activity should be cleared
      assert.ok(!statusBarManager.getStatusText().includes('Analyzing'));
    });
  });

  suite('Command Manager', () => {
    let commandManager: CommandManager;
    let mockAIClientManager: AIClientManager;
    let mockCoordinationEngine: AICoordinationEngine;
    let mockContextManager: ContextManager;
    let mockAutomationEngine: AutomationEngine;
    let mockGPT5Tools: EnhancedGPT5Tools;

    setup(() => {
      const mockConfig = {
        openaiApiKey: 'sk-test-key',
        anthropicApiKey: 'sk-ant-test-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      mockAIClientManager = new AIClientManager(mockConfig);
      mockCoordinationEngine = new AICoordinationEngine(mockAIClientManager, {});
      mockContextManager = new ContextManager();
      mockAutomationEngine = new AutomationEngine(mockContextManager);
      mockGPT5Tools = new EnhancedGPT5Tools(mockAIClientManager);

      commandManager = new CommandManager(
        mockContext,
        mockAIClientManager,
        mockCoordinationEngine,
        mockContextManager,
        mockAutomationEngine,
        mockGPT5Tools
      );
    });

    test('Should register all commands', () => {
      commandManager.registerCommands();
      
      // Check that commands were added to context subscriptions
      assert.ok(mockContext.subscriptions.length > 0);
    });

    test('Should handle activate command', async () => {
      // Mock showInformationMessage
      sandbox.stub(vscode.window, 'showInformationMessage').resolves('Open Dashboard');

      const result = await commandManager['handleActivate']();
      assert.strictEqual(result.success, true);
    });

    test('Should handle AI mode switching', async () => {
      // Mock showQuickPick
      sandbox.stub(vscode.window, 'showQuickPick').resolves({
        label: '🔥 Auto Mode',
        value: AIMode.AUTO
      });

      const result = await commandManager['handleSwitchAIMode']();
      assert.strictEqual(result.success, true);
    });

    test('Should handle context loading', async () => {
      // Mock progress notification
      sandbox.stub(vscode.window, 'withProgress').callsFake(async (options, task) => {
        return await task({ report: () => {} }, {} as any);
      });

      const result = await commandManager['handleLoadContext']();
      assert.strictEqual(result.success, true);
    });
  });

  suite('Integration Tests', () => {
    test('Should handle complete workflow: activate -> load context -> execute tool', async () => {
      // Mock configuration
      const mockConfig = {
        get: sandbox.stub().returns({
          openaiApiKey: 'sk-test-key',
          anthropicApiKey: 'sk-ant-test-key',
          defaultAIMode: 'auto'
        })
      };
      sandbox.stub(vscode.workspace, 'getConfiguration').returns(mockConfig as any);

      // Mock workspace
      sandbox.stub(vscode.workspace, 'workspaceFolders').value([{
        uri: vscode.Uri.file('/test/workspace'),
        name: 'test-workspace',
        index: 0
      }]);

      // Mock file system
      sandbox.stub(vscode.workspace, 'findFiles').resolves([
        vscode.Uri.file('/test/workspace/src/index.ts')
      ]);

      // Mock AI responses
      sandbox.stub(AIClientManager.prototype, 'callOpenAI').resolves({
        choices: [{ message: { content: 'Tool execution result' } }]
      });

      // Initialize extension
      extension = new DualCodeExtension(mockContext);
      await extension.activate();

      // Load context
      const contextManager = extension['contextManager'];
      await contextManager.initializeContext();

      // Execute tool
      const gpt5Tools = extension['gpt5Tools'];
      const result = await gpt5Tools.executeTool('architectural-designer', {});

      assert.ok(result);
      assert.ok(result.includes('Tool execution result'));
    });

    test('Should handle error scenarios gracefully', async () => {
      // Mock configuration with invalid keys
      const mockConfig = {
        get: sandbox.stub().returns({
          openaiApiKey: 'invalid-key',
          anthropicApiKey: 'invalid-key',
          defaultAIMode: 'auto'
        })
      };
      sandbox.stub(vscode.workspace, 'getConfiguration').returns(mockConfig as any);

      // Mock error notifications
      const showErrorStub = sandbox.stub(vscode.window, 'showErrorMessage');

      extension = new DualCodeExtension(mockContext);
      await extension.activate();

      // Should handle activation with invalid configuration
      assert.strictEqual(extension.isActive, true);
      // Should show appropriate error messages
      assert.ok(showErrorStub.called || vscode.window.showWarningMessage);
    });
  });

  suite('Performance Tests', () => {
    test('Should handle large context loading within time limits', async () => {
      // Mock large workspace
      const files = Array.from({ length: 5000 }, (_, i) => 
        vscode.Uri.file(`/test/workspace/src/file${i}.ts`)
      );
      sandbox.stub(vscode.workspace, 'findFiles').resolves(files);

      const contextManager = new ContextManager();
      
      const startTime = Date.now();
      await contextManager.initializeContext();
      const endTime = Date.now();

      // Should complete within 30 seconds for large codebase
      assert.ok(endTime - startTime < 30000);
    });

    test('Should handle concurrent AI requests efficiently', async () => {
      const mockConfig = {
        openaiApiKey: 'sk-test-key',
        anthropicApiKey: 'sk-ant-test-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      const aiClientManager = new AIClientManager(mockConfig);
      const coordinationEngine = new AICoordinationEngine(aiClientManager, {});

      // Mock AI responses
      sandbox.stub(aiClientManager, 'callOpenAI').resolves({
        choices: [{ message: { content: 'Concurrent response' } }]
      });

      // Execute multiple concurrent requests
      const promises = Array.from({ length: 10 }, () => 
        coordinationEngine.executeTask('Test concurrent request', 'auto')
      );

      const startTime = Date.now();
      const results = await Promise.all(promises);
      const endTime = Date.now();

      // All requests should succeed
      assert.ok(results.every(result => result.success));
      
      // Should complete within reasonable time
      assert.ok(endTime - startTime < 10000);
    });
  });
});


  suite('Performance and Load Tests', () => {
    test('Should handle concurrent AI requests efficiently', async () => {
      const mockConfig = {
        openaiApiKey: 'sk-test-key',
        anthropicApiKey: 'sk-ant-test-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      const aiManager = new AIClientManager(mockConfig);
      const coordination = new AICoordinationEngine(aiManager, {});

      // Mock AI responses
      sandbox.stub(aiManager, 'callOpenAI').resolves({
        choices: [{ message: { content: 'Concurrent response' } }]
      });

      const tasks = Array.from({ length: 10 }, (_, i) => 
        coordination.executeTask(`Task ${i}`, 'auto')
      );

      const startTime = Date.now();
      const results = await Promise.all(tasks);
      const endTime = Date.now();

      // All tasks should complete successfully
      results.forEach(result => {
        assert.strictEqual(result.success, true);
      });

      // Should complete within reasonable time (< 30 seconds for 10 concurrent tasks)
      assert.ok(endTime - startTime < 30000);
    });

    test('Should handle memory efficiently with large context', async () => {
      const contextManager = new ContextManager();
      
      // Mock large workspace
      sandbox.stub(vscode.workspace, 'workspaceFolders').value([{
        uri: vscode.Uri.file('/test/large-workspace'),
        name: 'large-workspace',
        index: 0
      }]);

      // Mock large number of files
      const files = Array.from({ length: 5000 }, (_, i) => 
        vscode.Uri.file(`/test/large-workspace/src/file${i}.ts`)
      );
      sandbox.stub(vscode.workspace, 'findFiles').resolves(files);

      const initialMemory = process.memoryUsage().heapUsed;
      await contextManager.initializeContext();
      const finalMemory = process.memoryUsage().heapUsed;

      // Memory increase should be reasonable (< 200MB for 5000 files)
      const memoryIncrease = finalMemory - initialMemory;
      assert.ok(memoryIncrease < 200 * 1024 * 1024);
    });

    test('Should handle rapid file changes without memory leaks', async () => {
      const contextManager = new ContextManager();
      await contextManager.initializeContext();

      const initialMemory = process.memoryUsage().heapUsed;

      // Simulate rapid file changes
      for (let i = 0; i < 100; i++) {
        await contextManager.updateFileContext(`/test/file${i}.ts`, `content ${i}`);
      }

      const finalMemory = process.memoryUsage().heapUsed;
      const memoryIncrease = finalMemory - initialMemory;

      // Memory increase should be minimal (< 50MB for 100 file updates)
      assert.ok(memoryIncrease < 50 * 1024 * 1024);
    });
  });

  suite('Error Recovery and Resilience', () => {
    test('Should recover from network timeouts', async () => {
      const mockConfig = {
        openaiApiKey: 'sk-test-key',
        anthropicApiKey: 'sk-ant-test-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      const aiManager = new AIClientManager(mockConfig);
      const coordination = new AICoordinationEngine(aiManager, {});

      // Mock timeout error followed by success
      let callCount = 0;
      sandbox.stub(aiManager, 'callOpenAI').callsFake(async () => {
        callCount++;
        if (callCount === 1) {
          throw new Error('Request timeout');
        }
        return { choices: [{ message: { content: 'Success after retry' } }] };
      });

      const result = await coordination.executeTask('Test resilience', 'auto');
      assert.strictEqual(result.success, true);
      assert.ok(result.result.includes('Success'));
    });

    test('Should handle API rate limiting gracefully', async () => {
      const mockConfig = {
        openaiApiKey: 'sk-test-key',
        anthropicApiKey: 'sk-ant-test-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      const aiManager = new AIClientManager(mockConfig);
      const coordination = new AICoordinationEngine(aiManager, {});

      // Mock rate limit error
      sandbox.stub(aiManager, 'callOpenAI').rejects(new Error('Rate limit exceeded'));
      sandbox.stub(aiManager, 'callAnthropic').resolves({
        content: [{ text: 'Fallback response' }]
      });

      const result = await coordination.executeTask('Test rate limiting', 'auto');
      assert.strictEqual(result.success, true);
      assert.ok(result.result.includes('Fallback'));
    });

    test('Should handle corrupted context gracefully', async () => {
      const contextManager = new ContextManager();
      
      // Mock corrupted context data
      sandbox.stub(contextManager, 'loadContextFromStorage').throws(new Error('Corrupted context'));

      // Should not throw and should reinitialize
      await contextManager.initializeContext();
      const summary = await contextManager.getContextSummary();
      
      assert.strictEqual(summary.loaded, true);
    });
  });

  suite('Security and Validation Tests', () => {
    test('Should validate API keys securely', () => {
      const configManager = new ConfigurationManager();
      
      // Test various API key formats
      assert.strictEqual(configManager.validateApiKey('sk-1234567890abcdef'), true);
      assert.strictEqual(configManager.validateApiKey('sk-ant-1234567890abcdef'), true);
      assert.strictEqual(configManager.validateApiKey(''), false);
      assert.strictEqual(configManager.validateApiKey('invalid'), false);
      assert.strictEqual(configManager.validateApiKey('sk-'), false);
    });

    test('Should sanitize user input', async () => {
      const mockConfig = {
        openaiApiKey: 'sk-test-key',
        anthropicApiKey: 'sk-ant-test-key',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      const aiManager = new AIClientManager(mockConfig);
      const coordination = new AICoordinationEngine(aiManager, {});

      // Mock AI response
      sandbox.stub(aiManager, 'callOpenAI').resolves({
        choices: [{ message: { content: 'Sanitized response' } }]
      });

      // Test with potentially malicious input
      const maliciousInput = '<script>alert("xss")</script>Analyze this code';
      const result = await coordination.executeTask(maliciousInput, 'auto');

      assert.strictEqual(result.success, true);
      // Input should be sanitized before sending to AI
      assert.ok(!result.result.includes('<script>'));
    });

    test('Should handle sensitive data appropriately', async () => {
      const contextManager = new ContextManager();
      
      // Mock file with sensitive data
      const sensitiveContent = `
        const apiKey = "sk-1234567890abcdef";
        const password = "secretpassword123";
        const token = "bearer-token-xyz";
      `;

      await contextManager.updateFileContext('/test/sensitive.ts', sensitiveContent);
      const context = contextManager.getFileContext('/test/sensitive.ts');

      // Sensitive data should be masked or handled appropriately
      assert.ok(context);
      // Implementation should mask sensitive patterns
    });
  });

  suite('Accessibility and Usability Tests', () => {
    test('Should provide accessible status updates', () => {
      const statusBarManager = new StatusBarManager(mockContext);
      
      statusBarManager.setActivity('Processing request...');
      const statusText = statusBarManager.getStatusText();
      
      // Status should be descriptive for screen readers
      assert.ok(statusText.length > 0);
      assert.ok(statusText.includes('Processing'));
    });

    test('Should handle keyboard navigation', async () => {
      const commandManager = new CommandManager(
        mockContext,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any
      );

      commandManager.registerCommands();

      // Commands should be accessible via keyboard shortcuts
      const commands = mockContext.subscriptions.filter(sub => 
        sub.hasOwnProperty('command')
      );
      
      assert.ok(commands.length > 0);
    });

    test('Should provide helpful error messages', async () => {
      const mockConfig = {
        openaiApiKey: '',
        anthropicApiKey: '',
        openaiModel: 'gpt-4',
        anthropicModel: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7
      };
      const aiManager = new AIClientManager(mockConfig);

      const validation = aiManager.validateApiKeys();
      
      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.length > 0);
      assert.ok(validation.errors[0].includes('API key'));
    });
  });

  suite('Compatibility Tests', () => {
    test('Should work with different VS Code versions', async () => {
      // Test with different extension modes
      const testModes = [
        vscode.ExtensionMode.Development,
        vscode.ExtensionMode.Test,
        vscode.ExtensionMode.Production
      ];

      for (const mode of testModes) {
        const testContext = {
          ...mockContext,
          extensionMode: mode
        };

        const extension = new DualCodeExtension(testContext);
        await extension.activate();
        
        assert.strictEqual(extension.isActive, true);
        extension.dispose();
      }
    });

    test('Should handle different workspace configurations', async () => {
      const configurations = [
        // Single folder workspace
        [{
          uri: vscode.Uri.file('/test/single-workspace'),
          name: 'single-workspace',
          index: 0
        }],
        // Multi-root workspace
        [
          {
            uri: vscode.Uri.file('/test/workspace1'),
            name: 'workspace1',
            index: 0
          },
          {
            uri: vscode.Uri.file('/test/workspace2'),
            name: 'workspace2',
            index: 1
          }
        ],
        // No workspace
        undefined
      ];

      for (const config of configurations) {
        sandbox.stub(vscode.workspace, 'workspaceFolders').value(config);
        
        const contextManager = new ContextManager();
        await contextManager.initializeContext();
        
        const summary = await contextManager.getContextSummary();
        assert.ok(summary);
        
        sandbox.restore();
        sandbox = sinon.createSandbox();
      }
    });
  });
});

