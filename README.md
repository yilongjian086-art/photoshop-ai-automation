# Photoshop AI Automation

Adobe Photoshop UXP 插件 + 本地 Bridge Server，实现：

- 接入多种云端 AI 平台（OpenAI / Stability / Gemini / 兼容 API 等）
- 接入本地部署 AI（ComfyUI / Automatic1111 / Ollama / LM Studio 等）
- 全流程自动化排版编辑
- 从指定文件夹智能拉取素材，进行拼凑与修图

## 架构概览

```
Photoshop (UXP Plugin)  ←→  Local Bridge Server (Node.js)  ←→  AI Providers
                                      ↓
                                 Material Folders (本地文件系统)
```

- **UXP Plugin**：面板 UI、导出画布/选区、导入结果为图层、与本地服务器通信
- **Bridge Server**：处理文件系统访问、AI 调度、素材检索、排版规划（通过 LLM）
- 所有敏感操作（文件读取、本地 AI 调用）都在服务器侧完成，插件只负责 UI 与 Photoshop API

## 功能规划

### 1. AI 平台接入
- 云端：OpenAI (gpt-image / DALL·E / GPT-4o)、Stability AI、Google Gemini、任意 OpenAI 兼容端点
- 本地：ComfyUI (HTTP API)、Automatic1111、Ollama / LM Studio（用于 LLM 规划排版）

### 2. 全流程自动化排版
用户输入自然语言需求，例如：
> “用素材文件夹里的产品图和背景，做一个电商海报，标题放顶部，价格放右下角”

流程：
1. LLM 生成排版计划（JSON：图层类型、位置、文本内容、需要的素材关键词）
2. 服务器扫描素材文件夹，按关键词/图像描述匹配文件
3. 缺失的元素调用生成式 AI 创建
4. 插件按计划在 Photoshop 中创建图层、放置素材、添加文字、应用效果

### 3. 文件夹素材智能拉取
- 支持指定一个或多个素材文件夹
- 按文件名、标签、或通过 AI 图像理解进行匹配
- 自动导入为图层并按规划排布

## 快速开始

### 1. 启动本地 Bridge Server
```bash
cd server
npm install
npm start
```
默认运行在 `http://127.0.0.1:3000`

### 2. 加载 UXP 插件
1. 安装 Adobe UXP Developer Tool
2. 在 Photoshop 中开启 Developer Mode
3. 在 UDT 中 Add Plugin → 选择 `plugin/manifest.json`
4. Load 插件
5. 在 Photoshop 中打开面板

### 3. 配置
在插件面板或服务器 `config` 中填入：
- 各平台 API Key
- 本地 ComfyUI 地址（默认 `http://127.0.0.1:8188`）
- 素材文件夹路径

## 开发计划

- [ ] 完善 UXP 插件面板 UI
- [ ] 实现与 Photoshop 画布/图层的双向同步
- [ ] 完善 AI Provider 抽象层
- [ ] 实现 LLM 驱动的排版规划引擎
- [ ] 素材文件夹扫描与智能匹配（文件名 + 可选 CLIP/视觉嵌入）
- [ ] 支持 ComfyUI 工作流直接调用
- [ ] 一键自动化流程示例

## 技术栈

- Photoshop UXP (JavaScript)
- Node.js + Express (Bridge Server)
- 可选：Python 后端（如需更强的图像处理或嵌入匹配）

## 许可证

MIT
