# Photoshop AI Automation

Adobe Photoshop UXP 插件 + 本地 Bridge Server。

**核心定位**：不做生成式出图。让 AI 像人一样操作 Photoshop 工具进行修图、拼凑、排版（放置图层、选区、蒙版、调整、变换、添加文字等）。支持提供参考图和素材文件夹，让 AI 参考后自动执行编辑。

## 架构

```
Photoshop (UXP Plugin)  ←→  Local Bridge Server (Node.js)
                                      ↓
                                 LLM (Ollama / OpenAI / Gemini 等)
                                      ↓
                                 素材文件夹 / 参考图
```

- **插件**：面板 UI + 调用 Photoshop UXP API 执行具体操作
- **Bridge Server**：扫描素材/参考图文件夹、调用 LLM 生成操作序列、管理文件路径
- AI 输出的是一系列 Photoshop 操作指令（JSON），而不是新生成的图片

## 安装方式

### 终端用户（推荐）
- 双击 `.ccx` 文件（通过 Creative Cloud Desktop 安装）
- 或使用自动安装程序（`.exe`）：见 `installer/` 目录和 `docs/installer.md`

### 开发阶段
用 UXP Developer Tool 加载 `plugin/manifest.json` 调试。

## 安装诊断与修复

如果安装失败或插件未在 Photoshop 中显示，运行 `installer/Diagnose-And-Repair.ps1` 可检测常见原因并给出修复建议。

## 核心流程

1. 用户在面板输入任务描述，并指定素材文件夹 / 参考图路径
2. Server 扫描文件夹，可选地让 LLM 理解图片内容
3. LLM 根据任务 + 可用素材，生成一个操作序列
4. 插件按序列调用 Photoshop UXP API 执行每一步
5. 用户可以随时中断、回滚或人工精修

## 功能特点

- **纯操作式修图**：AI 只发出 Photoshop 原生操作，不生成新像素
- **参考图 + 素材文件夹**：AI 可以“看到”参考图和素材后决定如何使用它们
- **全流程自动化**：从任务描述到完成排版/修图，可一键执行
- **可人工干预**：每步操作都可回滚，用户可随时接手

## 快速开始（开发）

```bash
cd server
npm install
npm start
```

用 UXP Developer Tool 加载 `plugin/manifest.json` 进行调试。

## 技术栈

- Photoshop UXP (JavaScript)
- Node.js Bridge Server
- LLM（Ollama / OpenAI / 兼容 API）负责规划操作序列

## 许可证

MIT
