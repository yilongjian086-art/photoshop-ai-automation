# 架构设计

## 核心流程

1. 用户在 Photoshop 插件面板输入自然语言任务 + 素材文件夹
2. 插件将请求发送到本地 Bridge Server
3. Server 使用 LLM（Ollama / OpenAI / Gemini）生成结构化排版计划（JSON）
4. Server 扫描素材文件夹，匹配需要的图片
5. 缺失元素调用生成式 AI（ComfyUI / OpenAI Image）创建
6. 插件接收计划 + 图片，在 Photoshop 中通过 UXP API 执行：
   - 创建/调整文档
   - 导入图片为图层
   - 添加文本图层
   - 应用变换、效果、混合模式

## 为什么需要 Bridge Server

UXP 插件对本地文件系统和本地服务的访问受到限制，且无法直接运行复杂的 AI 调度逻辑。Bridge Server 解决以下问题：

- 自由访问本地文件夹
- 统一代理各种 AI API（避免插件直接暴露 API Key）
- 运行复杂的规划与匹配逻辑
- 可以方便地集成 Python 工具（嵌入检索、图像处理）

## 扩展点

- 支持多个素材文件夹
- 图像嵌入检索（CLIP / SigLIP）实现语义匹配
- 支持 ComfyUI 工作流 JSON 直接上传执行
- 历史记录与可重复使用的模板
- 批量处理
