# Dual Code Quick Start Guide

Welcome to Dual Code - the world's first three-AI collaborative development environment! This guide will get you up and running in just 5 minutes.

## 🚀 Installation

### Step 1: Install from VS Code Marketplace

1. **Open VS Code**
2. **Go to Extensions** (`Ctrl+Shift+X` or `Cmd+Shift+X`)
3. **Search for "Dual Code"**
4. **Click "Install"** on the extension by AlienNova
5. **Reload VS Code** when prompted

### Step 2: Get Your API Keys

You'll need API keys from both OpenAI and Anthropic:

#### OpenAI API Key (for GPT-5/GPT-4)
1. Visit [platform.openai.com](https://platform.openai.com)
2. Sign up or log in
3. Go to "API Keys" section
4. Create a new secret key
5. Copy the key (starts with `sk-`)

#### Anthropic API Key (for Claude)
1. Visit [console.anthropic.com](https://console.anthropic.com)
2. Sign up or log in
3. Go to "API Keys" section
4. Create a new key
5. Copy the key (starts with `sk-ant-`)

### Step 3: Configure Dual Code

1. **Open VS Code Settings** (`Ctrl+,` or `Cmd+,`)
2. **Search for "Dual Code"**
3. **Enter your API keys**:
   - `Dual Code: OpenAI API Key` → Paste your OpenAI key
   - `Dual Code: Anthropic API Key` → Paste your Anthropic key

## 🎯 First Steps

### Activate Dual Code

1. **Open Command Palette** (`Ctrl+Shift+P` or `Cmd+Shift+P`)
2. **Type**: `Dual Code: Activate`
3. **Press Enter**

You should see the Dual Code status bar appear at the bottom showing "Auto Mode".

### Open a Project

1. **Open your project** in VS Code
2. **Wait for context analysis** (10-60 seconds depending on project size)
3. **Look for the context loading indicator** in the status bar

### Try Your First AI Interaction

1. **Open Chat Interface**:
   - Press `Ctrl+Shift+P` (or `Cmd+Shift+P`)
   - Type `Dual Code: Open Chat`
   - Press Enter

2. **Ask a question**:
   ```
   "Analyze my project structure and suggest improvements"
   ```

3. **Watch the magic happen**! Dual Code will:
   - Automatically choose the best AI for your question
   - Analyze your entire codebase
   - Provide intelligent recommendations

## 🎮 Essential Features to Try

### 1. AI Mode Selection

Click the AI mode indicator in the status bar to switch between:

- **Auto Mode** ⭐⭐⭐⭐ (Recommended): Intelligent task routing
- **Consensus Mode** ⭐⭐⭐⭐⭐ (Most Powerful): All AIs collaborate
- **Parallel Mode** ⭐⭐⭐⭐: Multiple AIs work simultaneously
- **Single AI Modes**: GPT-5, Claude, or Codex only

### 2. Code Analysis

1. **Select some code** in your editor
2. **Right-click** and choose "Dual Code Tools"
3. **Try**: "Analyze with Dual Code"
4. **Get instant insights** about quality, security, and performance

### 3. Specialized Tools

Access 24 powerful tools via Command Palette:

**Quick Examples**:
- `Dual Code: Architectural Designer` - Design system architecture
- `Dual Code: Performance Optimizer` - Optimize slow code
- `Dual Code: Security Scanner` - Find security vulnerabilities
- `Dual Code: Deep Debugger` - Debug complex issues

### 4. Dashboard Overview

1. **Open Dashboard**: `Ctrl+Shift+P` → `Dual Code: Open Dashboard`
2. **Explore**:
   - Project metrics and health scores
   - AI activity and performance
   - Quick access to all tools
   - Context management status

## 💡 Pro Tips for New Users

### Start with Auto Mode
Auto Mode intelligently routes your questions to the best AI:
- Architecture questions → GPT-5
- Security concerns → Claude
- Code implementation → GPT-5 Codex

### Use Consensus Mode for Important Decisions
When making critical choices, switch to Consensus Mode for the highest quality results.

### Leverage Context Awareness
Dual Code understands your entire project. Ask questions like:
- "What's the overall architecture of this application?"
- "Find all security vulnerabilities in my codebase"
- "Suggest performance improvements for my API endpoints"

### Explore the Tools
Don't just use chat - explore the 24 specialized tools for specific tasks:
- **Planning a new feature?** → Use System Planner
- **Code running slowly?** → Use Performance Optimizer
- **Need tests?** → Use Test Automator

## 🔧 Common Workflows

### New Project Setup
```
1. Open your project in VS Code
2. Activate Dual Code
3. Ask: "Analyze my project and suggest initial improvements"
4. Use Architectural Designer for system planning
5. Set up CI/CD with the CI/CD Engineer tool
```

### Code Review Process
```
1. Select code to review
2. Use Security Scanner for security issues
3. Use Performance Optimizer for performance
4. Use Code Quality Analyzer for best practices
5. Apply suggestions and iterate
```

### Debugging Workflow
```
1. Encounter a bug
2. Use Deep Debugger tool
3. Provide error details and context
4. Get step-by-step debugging strategy
5. Implement fixes with AI assistance
```

## 🛠️ Troubleshooting

### "API Key Invalid" Error
- Check that your API keys are correctly formatted
- Verify keys are active and have sufficient credits
- Make sure there are no extra spaces

### Slow Performance
- Check your internet connection
- Reduce context size in settings if needed
- Try switching to a faster AI mode

### Context Not Loading
- Ensure you have read permissions for project files
- Try reloading VS Code window
- Check VS Code output panel for errors

## 🎉 You're Ready!

Congratulations! You now have the most powerful AI development environment at your fingertips. Here's what you can do next:

### Immediate Actions
1. **Try different AI modes** to see which works best for your style
2. **Explore the 24 specialized tools** for your specific needs
3. **Ask complex questions** about your codebase
4. **Use the dashboard** to monitor your development metrics

### Learn More
- **Read the [User Guide](docs/USER_GUIDE.md)** for detailed features
- **Check out [examples and tutorials](https://aliennova.com/dual-code/tutorials)**
- **Join our [Discord community](https://discord.gg/aliennova)** for tips and support

### Get Support
- **GitHub Issues**: [Report problems](https://github.com/kimhons/dual-code-extension/issues)
- **Documentation**: [Complete guides](https://aliennova.com/dual-code/docs)
- **Email**: [support@aliennova.com](mailto:support@aliennova.com)

---

**Welcome to the future of AI-powered development! 🚀**

*Built with ❤️ by [AlienNova](https://aliennova.com)*

