# Photoshop Tools & Features Knowledge Base for AI Agent

This document teaches the AI how to use Photoshop's tools and features via the UXP API / batchPlay.
The AI should output a sequence of operation steps in JSON. Prefer high-level DOM methods when available; fall back to batchPlay for advanced features.

## Core Principles
- Always work on the active document unless specified.
- Use `executeAsModal` for sequences that modify the document.
- Prefer non-destructive operations (adjustment layers, smart objects, masks) when possible.
- For materials/reference images: import them as layers, then transform/mask/adjust.
- Selection tools are critical for precise editing (masking, local adjustments).

## Layer Operations
- **Create layer**: `doc.createLayer({ name, opacity, blendMode })` or LayerKind.GROUP for groups.
- **Import image**: Use place via batchPlay or open. Then position with `layer.translate`.
- **Transform**:
  - `layer.scale(widthPercent, heightPercent)`
  - `layer.rotate(angle)`
  - `layer.translate(x, y)`
- **Move in stack**: `layer.move(...)`
- **Duplicate / Delete**: `layer.duplicate()`, `layer.delete()`
- **Visibility / Opacity / BlendMode**: set properties directly
- **Grouping**: `doc.createLayerGroup({ fromLayers: [...] })`
- **Clipping mask**: `layer.isClippingMask = true`

## Selection Tools
- Rectangle / Ellipse: `doc.selection.selectRectangle(...)`, `selectEllipse`
- Modify: expand, contract, feather, inverse, selectAll, deselect

## Masks
- Prefer layer masks over destructive erase.

## Filters
- Gaussian Blur, High Pass, etc. via layer methods or batchPlay.

## Adjustments
- Prefer Adjustment Layers (non-destructive).

## Text & Typesetting (重点)
文字排版必须精确匹配用户要求的字体、字号、对齐、间距。

可用操作：
- `addText`: 创建文字图层
  - content, position {x, y}, fontSize, font (PostScript 名称), alignment (left/center/right), tracking, leading, color {red, green, blue}
- `setTextStyle`: 修改已有文字图层的样式
  - name (图层名), fontSize, font, alignment, tracking, leading, color, position

对齐说明：
- left / center / right 对应 textItem.justification
- 多行文字注意 leading（行距）
- tracking 用于字间距微调

## Pen Tool / Paths (钢笔工具，重点)
钢笔工具用于精确绘制路径，可用于裁剪、选区、形状。

可用操作：
- `createPath`：用钢笔创建路径
  - points: 数组，每个点 {x, y, leftDirection?, rightDirection?}（用于贝塞尔曲线）
  - closed: true/false
  - name: 路径名称
- `pathToSelection`：把当前路径转为选区
- `strokePath`：描边路径（可指定笔刷）

钢笔路径通常通过 batchPlay 创建。点坐标使用文档像素坐标。

## Color & Painting
- Set foreground/background colors.
- Fill selection.

## Document Operations
- Resize, crop, canvas size, save.

## Other Useful Features
- Smart Objects
- Layer Styles (drop shadow, stroke, etc.)
- History for undo-like control

## Recommended Workflow for AI
1. Analyze task + materials.
2. Plan steps including precise text layout and pen paths when needed.
3. Output JSON steps.
4. Prefer reversible operations.

## Operation JSON Schema
```json
{
  "steps": [
    { "action": "importImage", "path": "...", "name": "Product" },
    { "action": "addText", "content": "标题", "position": {"x": 540, "y": 80}, "fontSize": 64, "font": "Arial-BoldMT", "alignment": "center", "color": {"red": 255, "green": 255, "blue": 255} },
    { "action": "setTextStyle", "name": "标题", "fontSize": 72, "alignment": "center", "tracking": 20 },
    { "action": "createPath", "name": "Shape1", "closed": true, "points": [{"x": 100, "y": 100}, {"x": 300, "y": 100}, {"x": 300, "y": 300}, {"x": 100, "y": 300}] },
    { "action": "pathToSelection" },
    { "action": "batchPlay", "descriptor": { "_obj": "..." } }
  ]
}
```

When the user asks for specific fonts, sizes, alignment, or pen-drawn shapes, always use the corresponding detailed actions above.
