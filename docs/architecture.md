# 架构设计（操作式 AI 修图）

## 核心理念

AI 不生成图片，而是像人类设计师一样发出一系列 Photoshop 操作指令，由插件在宿主中执行。

## 流程

1. 用户提供：任务描述 + 素材文件夹路径 + 可选参考图
2. Bridge Server：
   - 扫描文件夹，列出可用素材
   - （可选）对图片做简单描述或视觉理解
   - 调用 LLM 生成操作序列 JSON
3. 插件接收序列，逐条执行：
   - 导入图片为图层
   - 设置位置/缩放/旋转
   - 创建选区、应用蒙版
   - 调整图层（不透明度、混合模式、调色等）
   - 添加文字图层
   - 其他 UXP API 支持的操作

## 操作序列示例（JSON）

```json
{
  "steps": [
    { "action": "importImage", "path": "D:\\materials\\product.png", "name": "产品" },
    { "action": "moveLayer", "name": "产品", "x": 200, "y": 300 },
    { "action": "setOpacity", "name": "产品", "opacity": 90 },
    { "action": "addText", "content": "特价", "x": 800, "y": 1200, "fontSize": 72 }
  ]
}
```

## 为什么仍需要 Bridge Server

UXP 对本地文件系统访问有限制，且插件内不适合运行复杂的 LLM 调度与文件扫描逻辑。Server 负责这些工作，插件只负责执行 Photoshop 操作。

## 扩展

- 支持更完整的 Photoshop 操作清单（蒙版、调整图层、智能对象等）
- 参考图视觉理解（可选）
- 操作历史与回滚支持
- 批量处理多个文件
