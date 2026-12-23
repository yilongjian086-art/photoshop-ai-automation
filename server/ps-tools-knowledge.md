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
- **Create layer**: `doc.createLayer({ name, opacity, blendMode })`
- **Import image**: place via batchPlay or open, then transform.
- **Transform**: scale, rotate, translate
- **Convert to Smart Object**: `convertToSmartObject` (非破坏性变换/滤镜)
- **Duplicate / Delete / Move in stack**
- **Visibility / Opacity / BlendMode**
- **Grouping / Clipping mask**

## Selection Tools
- Rectangle / Ellipse selection
- Modify selection (expand, feather, inverse)

## Masks (蒙版)
- `createLayerMask`: 从当前选区创建图层蒙版（reveal 或 hide）
- Prefer masks over destructive erase.

## Layer Styles (图层样式)
- `applyLayerStyle`: 添加图层样式
  - styles: dropShadow, outerGlow, stroke, bevelEmboss, etc.
  - params: 颜色、大小、不透明度、距离等

## Filters
- Gaussian Blur, High Pass, etc.

## Adjustments
- Adjustment Layers (non-destructive)

## Text & Typesetting
- `addText` / `setTextStyle`: font, fontSize, alignment, tracking, leading, color, position

## Pen Tool / Paths (钢笔 + 贝塞尔)
- `createPath`
  - points: [{x, y, leftDirection?: [x,y], rightDirection?: [x,y]}]
  - 支持完整贝塞尔曲线控制点
  - closed: true/false
- `pathToSelection`
- `strokePath`

## Color & Painting
- Fill selection, set colors.

## Document Operations
- Resize, crop, canvas, save.

## Recommended Workflow
1. Analyze task.
2. Use precise text, pen paths with Bezier, masks, layer styles, smart objects as needed.
3. Output JSON steps.
4. Prefer non-destructive.

## Operation JSON Schema
```json
{
  "steps": [
    { "action": "importImage", "path": "...", "name": "Product" },
    { "action": "convertToSmartObject", "name": "Product" },
    { "action": "applyLayerStyle", "name": "Product", "style": "dropShadow", "params": {"opacity": 50, "distance": 8, "size": 5} },
    { "action": "createSelection", "type": "rectangle", "bounds": [100,100,400,400] },
    { "action": "createLayerMask", "name": "Product", "reveal": true },
    { "action": "addText", "content": "标题", "fontSize": 64, "alignment": "center", "font": "Arial-BoldMT" },
    { "action": "createPath", "name": "Curve", "closed": false, "points": [
      {"x": 100, "y": 200, "rightDirection": [150, 100]},
      {"x": 300, "y": 200, "leftDirection": [250, 300]}
    ] }
  ]
}
```
