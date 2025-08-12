# Dual Code User Guide

## 🎯 Getting Started

Welcome to Dual Code - the most powerful AI development environment with three-AI collaboration! This guide will help you master all features and get the most out of your AI-powered development experience.

## 🤖 Understanding the Three AI System

### GPT-5 (Strategic AI) 🚀
- **Best for**: Architecture design, performance optimization, innovation
- **Strengths**: Strategic thinking, complex problem solving, system design
- **Tools**: 24 specialized tools including Architectural Designer, Performance Optimizer

### Claude Code (Quality AI) 🛡️
- **Best for**: Code quality, security, best practices, testing
- **Strengths**: Code analysis, security scanning, quality assurance
- **Tools**: All existing Claude Code extension capabilities

### GPT-5 Codex (Implementation AI) ⚡
- **Best for**: Code generation, repository operations, automation
- **Strengths**: Writing code, file operations, implementation
- **Tools**: Advanced code generation with repository awareness

## 🎮 AI Collaboration Modes

### 🔥 Auto Mode (Recommended)
**What it does**: Automatically chooses the best AI for each task
**Power Level**: ⭐⭐⭐⭐ (4/5)
**Speed**: ⭐⭐⭐⭐ (4/5)
**Best for**: Daily development, general coding, when you want optimal results

**Example**:
```
You: "Fix this security vulnerability"
→ Auto routes to Claude (security expert)
→ Gets secure solution with best practices
```

### 🤝 Consensus Mode (Most Powerful)
**What it does**: All three AIs work together, then create optimal synthesis
**Power Level**: ⭐⭐⭐⭐⭐ (5/5)
**Speed**: ⭐⭐ (2/5)
**Best for**: Critical decisions, complex architecture, production code

**Example**:
```
You: "Design authentication system"
→ GPT-5: Creates architecture
→ Claude: Ensures security
→ Codex: Implements solution
→ GPT-5: Synthesizes optimal result
```

### 🔀 Parallel Mode
**What it does**: Multiple AIs work simultaneously, results combined
**Power Level**: ⭐⭐⭐⭐ (4/5)
**Speed**: ⭐⭐⭐ (3/5)
**Best for**: Code analysis, research, getting multiple perspectives

### ➡️ Sequential Mode
**What it does**: AIs work one after another in sequence
**Power Level**: ⭐⭐⭐ (3/5)
**Speed**: ⭐⭐⭐ (3/5)
**Best for**: Step-by-step processes, iterative improvement

### Single AI Modes
- **🚀 GPT-5 Only**: For strategic thinking and innovation
- **🛡️ Claude Only**: For quality and security focus

## 🎨 User Interface

### Status Bar
Located at the bottom of VS Code:
- **AI Mode Indicator**: Shows current collaboration mode
- **Activity Status**: Shows what AI is currently doing
- **Click to Switch**: Click mode indicator to change AI mode

### Chat Interface
Access via: `Ctrl+Shift+P` → "Dual Code: Open Chat"
- **Context-Aware**: Understands your entire codebase
- **AI Mode Selection**: Switch AIs during conversation
- **Syntax Highlighting**: Code blocks with proper highlighting
- **Persistent History**: Chat saved with project

### Dashboard
Access via: `Ctrl+Shift+P` → "Dual Code: Open Dashboard"
- **Project Overview**: Complete project status and metrics
- **Tool Access**: Quick access to all 24 AI tools
- **Performance Metrics**: AI usage statistics
- **Context Status**: Real-time context loading status

### Tree View
Located in the Explorer panel:
- **Project Structure**: Visual project organization
- **Tool Categories**: Organized access to AI tools
- **Context Information**: Real-time context status

## 🛠️ The 24 Enhanced Tools

### 🏗️ Architectural Tools
1. **Architectural Designer**: System architecture and high-level design
2. **System Planner**: Comprehensive system planning and roadmaps
3. **Pattern Analyzer**: Design pattern analysis and recommendations
4. **Scalability Engineer**: Scalable system design and optimizations

### ⚡ Performance Tools
5. **Performance Optimizer**: Code and system performance optimization
6. **Bottleneck Detector**: Performance bottleneck identification
7. **Resource Analyzer**: System resource usage optimization
8. **Load Tester**: Load testing strategy generation

### 💡 Innovation Tools
9. **Solution Innovator**: Creative solutions to complex problems
10. **Technology Scout**: Emerging technology research
11. **Algorithm Designer**: Custom algorithm and data structure design
12. **Integration Specialist**: System integration and API design

### 🔍 Debugging Tools
13. **Deep Debugger**: Advanced debugging and issue resolution
14. **Complexity Analyzer**: Code and system complexity analysis
15. **Dependency Mapper**: Dependency analysis and visualization
16. **Security Scanner**: Security vulnerability analysis

### 🤖 Automation Tools
17. **Workflow Automator**: Development workflow automation
18. **CI/CD Engineer**: Continuous integration and deployment
19. **Deployment Orchestrator**: Deployment strategy and automation
20. **Test Automator**: Automated testing strategy and implementation

### 📊 Strategic Tools
21. **Tech Advisor**: Technology decision making and recommendations
22. **Roadmap Planner**: Technical roadmap planning and strategy
23. **Risk Assessor**: Technical risk assessment and mitigation
24. **Decision Maker**: Data-driven technical decision support

## 🎯 Common Workflows

### 1. Starting a New Project
```
1. Open project in VS Code
2. Activate Dual Code: Ctrl+Shift+P → "Dual Code: Activate"
3. Wait for context loading (30-60 seconds)
4. Open chat: Ctrl+Shift+P → "Dual Code: Open Chat"
5. Ask: "Analyze my project structure and suggest improvements"
```

### 2. Code Review and Improvement
```
1. Select code you want to review
2. Right-click → "Dual Code: Analyze Selection"
3. Choose mode: Consensus (for thorough review)
4. Get comprehensive analysis with improvements
5. Apply suggestions and iterate
```

### 3. Architecture Design
```
1. Open chat in Consensus mode
2. Ask: "Design architecture for [your requirements]"
3. Get collaborative design from all three AIs
4. Use Architectural Designer tool for detailed design
5. Implement with GPT-5 Codex assistance
```

### 4. Security Audit
```
1. Set mode to Claude (security expert)
2. Use Security Scanner tool
3. Review findings and recommendations
4. Apply security improvements
5. Re-scan to verify fixes
```

### 5. Performance Optimization
```
1. Set mode to GPT-5 (performance expert)
2. Use Performance Optimizer tool
3. Identify bottlenecks with Bottleneck Detector
4. Apply optimizations
5. Test improvements
```

## 🔧 Advanced Features

### Context Management for Large Codebases

Dual Code intelligently handles projects with 200k+ lines of code:

- **Hierarchical Chunking**: Organizes code into logical chunks
- **Priority Loading**: Loads most relevant code first
- **Real-time Updates**: Updates context as you work
- **Smart Caching**: Keeps frequently used code in memory

### Intelligent Task Routing

Auto mode uses sophisticated logic to choose the best AI:

```typescript
// Examples of automatic routing
"Fix bug" → Claude (debugging expert)
"Design API" → GPT-5 (architecture expert)  
"Generate tests" → Codex (implementation expert)
"Security review" → Claude (security expert)
"Performance analysis" → GPT-5 (optimization expert)
```

### Collaborative Intelligence

Consensus mode creates superior results by:

1. **Multiple Perspectives**: Each AI analyzes from their expertise
2. **Cross-Validation**: AIs review each other's work
3. **Synthesis**: GPT-5 combines the best ideas into optimal solution
4. **Quality Assurance**: Final result validated by all AIs

## 📊 Monitoring and Analytics

### Performance Metrics
- **Response Times**: Average AI response times
- **Token Usage**: API token consumption tracking
- **Success Rates**: Task completion success rates
- **Context Efficiency**: Context loading and usage metrics

### Usage Analytics
- **Tool Usage**: Which tools you use most
- **AI Preferences**: Which AIs work best for your tasks
- **Time Savings**: Estimated time saved with AI assistance
- **Quality Improvements**: Code quality metrics over time

## 🎨 Customization

### Keyboard Shortcuts
- `Ctrl+Shift+D`: Switch AI Mode
- `Ctrl+Shift+H`: Open Chat
- `Ctrl+Shift+Alt+D`: Open Dashboard
- `Ctrl+Shift+A`: Analyze Selection
- `Ctrl+Shift+T`: Run Tool

### Custom Prompts
Create custom prompts for your specific needs:

```json
{
  "dualCode.customPrompts": {
    "codeReview": "Review this code for quality, security, and performance",
    "documentation": "Generate comprehensive documentation for this code",
    "testing": "Create unit tests with high coverage for this function"
  }
}
```

### Workspace Settings
Configure per-project settings:

```json
{
  "dualCode.projectType": "web-application",
  "dualCode.preferredAI": "auto",
  "dualCode.enabledTools": ["all"],
  "dualCode.contextDepth": "full"
}
```

## 🚀 Pro Tips

### 1. Use the Right Mode for the Task
- **Quick fixes**: Auto mode
- **Important decisions**: Consensus mode
- **Code generation**: GPT-5 or Codex
- **Security review**: Claude mode

### 2. Leverage Context Awareness
- Dual Code understands your entire project
- Ask questions about any part of your codebase
- Reference files, functions, and patterns by name

### 3. Combine Tools for Best Results
```
1. Use Architectural Designer for system design
2. Use Security Scanner for security review
3. Use Performance Optimizer for optimization
4. Use Test Automator for comprehensive testing
```

### 4. Iterate and Improve
- Start with Auto mode for initial analysis
- Switch to Consensus for important improvements
- Use specific tools for targeted enhancements
- Continuously refine based on AI suggestions

### 5. Monitor Performance
- Check dashboard regularly for insights
- Optimize settings based on usage patterns
- Adjust context settings for better performance

## 🔍 Troubleshooting

### Common Issues and Solutions

#### Slow Response Times
- **Reduce context size**: Lower `maxContextTokens` setting
- **Use faster modes**: Auto or single AI modes
- **Check internet**: Ensure stable connection

#### Inaccurate Results
- **Provide more context**: Be specific in your requests
- **Use Consensus mode**: For higher accuracy
- **Update context**: Ensure context is current

#### API Errors
- **Check API keys**: Verify keys are valid and have credits
- **Check rate limits**: Avoid too many concurrent requests
- **Try different AI**: Switch to alternative AI if one fails

## 📚 Learning Resources

### Documentation
- **Installation Guide**: Complete setup instructions
- **API Reference**: Detailed API documentation
- **Tool Reference**: Guide to all 24 tools

### Examples
- **Sample Projects**: Example projects with Dual Code integration
- **Use Cases**: Real-world usage examples
- **Best Practices**: Recommended patterns and practices

### Community
- **GitHub Discussions**: Community Q&A and discussions
- **Discord Server**: Real-time chat with other users
- **Blog Posts**: Tips, tricks, and advanced techniques

## 🎉 Conclusion

Dual Code transforms your development experience with three-AI collaboration, intelligent context management, and 24 specialized tools. Whether you're working on a small script or a massive enterprise application, Dual Code provides the AI assistance you need to code faster, better, and smarter.

**Start exploring and discover the power of AI-assisted development!** 🚀

---

**Need help?** Check our [troubleshooting guide](./TROUBLESHOOTING.md) or visit [aliennova.com/dual-code/support](https://aliennova.com/dual-code/support).

