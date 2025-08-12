# Dual Code Installation Guide

## 🚀 Quick Installation

### Method 1: VS Code Marketplace (Recommended)

1. **Open VS Code**
2. **Go to Extensions** (`Ctrl+Shift+X` or `Cmd+Shift+X`)
3. **Search for "Dual Code"**
4. **Click "Install"** on the Dual Code extension by AlienNova
5. **Reload VS Code** when prompted

### Method 2: One-Click Install

1. **Visit**: [aliennova.com/dual-code/install](https://aliennova.com/dual-code/install)
2. **Click "Install for VS Code"**
3. **VS Code will open** with installation prompt
4. **Click "Install"** in VS Code

### Method 3: Manual Installation

1. **Download** the latest `.vsix` file from [GitHub Releases](https://github.com/kimhons/dual-code-extension/releases)
2. **Open VS Code**
3. **Open Command Palette** (`Ctrl+Shift+P` or `Cmd+Shift+P`)
4. **Type**: `Extensions: Install from VSIX...`
5. **Select** the downloaded `.vsix` file
6. **Reload VS Code**

## ⚙️ Configuration

### 1. API Keys Setup

After installation, you'll need to configure your AI API keys:

1. **Open VS Code Settings** (`Ctrl+,` or `Cmd+,`)
2. **Search for "Dual Code"**
3. **Configure the following**:

```json
{
  "dualCode.openaiApiKey": "sk-your-openai-api-key",
  "dualCode.anthropicApiKey": "sk-ant-your-anthropic-api-key",
  "dualCode.defaultAIMode": "auto"
}
```

### 2. Get API Keys

#### OpenAI API Key (for GPT-5/GPT-4)
1. **Visit**: [platform.openai.com](https://platform.openai.com)
2. **Sign up/Login** to your account
3. **Go to API Keys** section
4. **Create new secret key**
5. **Copy the key** (starts with `sk-`)

#### Anthropic API Key (for Claude)
1. **Visit**: [console.anthropic.com](https://console.anthropic.com)
2. **Sign up/Login** to your account
3. **Go to API Keys** section
4. **Create new key**
5. **Copy the key** (starts with `sk-ant-`)

### 3. Workspace Setup

1. **Open your project** in VS Code
2. **Open Command Palette** (`Ctrl+Shift+P`)
3. **Type**: `Dual Code: Activate`
4. **Wait for context loading** (may take 30-60 seconds for large projects)
5. **You're ready to go!**

## 🎯 First Steps

### 1. Check Installation

1. **Look for Dual Code icon** in the status bar (bottom of VS Code)
2. **Should show current AI mode** (default: Auto)
3. **Click the icon** to switch AI modes

### 2. Open Chat

1. **Open Command Palette** (`Ctrl+Shift+P`)
2. **Type**: `Dual Code: Open Chat`
3. **Start chatting** with your AI assistant

### 3. Try a Tool

1. **Select some code** in your editor
2. **Right-click** and look for "Dual Code" options
3. **Try**: "Analyze with Dual Code"

## 🔧 Advanced Configuration

### AI Mode Settings

```json
{
  "dualCode.defaultAIMode": "auto",           // auto, consensus, parallel, sequential, gpt5, claude
  "dualCode.autoSwitchAI": true,              // Automatically switch AI based on task
  "dualCode.enableContextAnalysis": true,     // Enable intelligent context analysis
  "dualCode.maxContextTokens": 100000,        // Maximum tokens for context
  "dualCode.contextUpdateInterval": 30000     // Context update interval (ms)
}
```

### Performance Settings

```json
{
  "dualCode.enableCaching": true,             // Enable response caching
  "dualCode.maxConcurrentRequests": 3,       // Maximum concurrent AI requests
  "dualCode.requestTimeout": 60000,          // Request timeout (ms)
  "dualCode.enableProgressNotifications": true // Show progress notifications
}
```

### UI Settings

```json
{
  "dualCode.showStatusBar": true,             // Show status bar item
  "dualCode.enableTreeView": true,           // Show tree view panel
  "dualCode.chatPosition": "panel",          // panel, sidebar, editor
  "dualCode.dashboardAutoOpen": false        // Auto-open dashboard on activation
}
```

## 🛠️ Troubleshooting

### Common Issues

#### 1. "API Key Invalid" Error
- **Check**: API key format (OpenAI: `sk-...`, Anthropic: `sk-ant-...`)
- **Verify**: Keys are active and have sufficient credits
- **Test**: Keys work in the respective AI platforms

#### 2. "Context Loading Failed"
- **Check**: Workspace is properly opened in VS Code
- **Verify**: You have read permissions for project files
- **Try**: Reload VS Code and reactivate Dual Code

#### 3. "AI Request Failed"
- **Check**: Internet connection
- **Verify**: API keys have sufficient credits
- **Try**: Switch to different AI mode

#### 4. Slow Performance
- **Check**: Project size (very large projects may take longer)
- **Adjust**: `maxContextTokens` setting to lower value
- **Try**: Disable `enableContextAnalysis` temporarily

### Getting Help

1. **Check**: [GitHub Issues](https://github.com/kimhons/dual-code-extension/issues)
2. **Search**: Existing issues for your problem
3. **Create**: New issue with detailed description
4. **Include**: VS Code version, extension version, error messages

### Debug Mode

Enable debug logging:

```json
{
  "dualCode.logLevel": "debug",
  "dualCode.enableDebugMode": true
}
```

Check logs in: **Output Panel** → **Dual Code**

## 📋 System Requirements

### Minimum Requirements
- **VS Code**: Version 1.74.0 or higher
- **Node.js**: Version 16.0 or higher (for development)
- **Memory**: 4GB RAM minimum
- **Storage**: 100MB free space

### Recommended Requirements
- **VS Code**: Latest version
- **Memory**: 8GB RAM or higher
- **Storage**: 500MB free space
- **Internet**: Stable broadband connection

### Supported Platforms
- **Windows**: 10/11 (x64)
- **macOS**: 10.15 or higher (Intel/Apple Silicon)
- **Linux**: Ubuntu 18.04+, CentOS 7+, other modern distributions

## 🔄 Updates

### Automatic Updates
- **VS Code Marketplace**: Updates automatically
- **Check**: Extensions view for update notifications

### Manual Updates
1. **Download**: Latest version from marketplace or GitHub
2. **Install**: Following installation methods above
3. **Reload**: VS Code to apply updates

## 🎉 You're Ready!

Congratulations! Dual Code is now installed and configured. You have access to:

- **Three AI Systems**: GPT-5, Claude Code, and GPT-5 Codex
- **24 Specialized Tools**: For every development need
- **Intelligent Context**: Understanding of your entire codebase
- **Professional Interface**: Beautiful VS Code integration

**Start coding with the most powerful AI development assistant ever created!** 🚀

---

**Need help?** Visit [aliennova.com/dual-code/support](https://aliennova.com/dual-code/support) or check our [documentation](https://github.com/kimhons/dual-code-extension/docs).

