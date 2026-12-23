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
- **Import image**: Use `app.open` or place via batchPlay / `doc.placeFile` patterns. Then position with `layer.translate` / `layer.nudge`.
- **Transform**:
  - `layer.scale(widthPercent, heightPercent, anchor)`
  - `layer.rotate(angle, anchor)`
  - `layer.translate(x, y)` or `layer.nudge`
  - Free transform / perspective via batchPlay `_obj: "transform"`
- **Move in stack**: `layer.move(target, ElementPlacement.PLACEBEFORE / PLACEAFTER / PLACEINSIDE)`
- **Duplicate / Delete**: `layer.duplicate()`, `layer.delete()`
- **Visibility / Opacity / BlendMode**: set `layer.visible`, `layer.opacity`, `layer.blendMode`
- **Grouping**: `doc.createLayerGroup({ fromLayers: [...] })`
- **Clipping mask**: set `layer.isClippingMask = true`

## Selection Tools
- Rectangle / Ellipse / Polygon / Freeform: `doc.selection.selectRectangle(...)`, `selectEllipse`, etc.
- Lasso / Magic Wand / Quick Selection: primarily via batchPlay (`_obj: "set"` with selection descriptors) or recorded actions.
- Modify selection: `selection.expand()`, `contract()`, `feather()`, `smooth()`, `inverse()`, `selectAll()`, `deselect()`.
- Load / Save selection: `selection.load()`, `selection.save()`.
- Use selections to create masks, fill, or apply local adjustments.

## Masks
- Layer mask: create via batchPlay or by applying selection then `Layer > Layer Mask > Reveal Selection`.
- Vector mask, Filter mask properties: `layer.layerMaskDensity`, `layer.layerMaskFeather`.
- Prefer masks over erasing for non-destructive workflow.

## Filters (Layer methods, mostly 23.5+)
Common useful ones for retouching/collage:
- Blur: `applyGaussianBlur(radius)`, `applyBlur()`, `applyLensBlur(...)`
- Sharpen: `applyUnsharpMask` (via batchPlay or later API), High Pass + blend
- Noise: `applyAddNoise`, `applyDespeckle`, `applyDustAndScratches`
- Artistic / Distort: `applyDiffuseGlow`, `applyGlassEffect`, `applyDisplace`
- Others: `applyClouds`, `applyHighPass`, `applyLensFlare`, etc.
Use these after importing materials or on selected areas.

## Adjustments
- Prefer Adjustment Layers (non-destructive): Curves, Levels, Hue/Saturation, Color Balance, Brightness/Contrast, Selective Color, etc. Create via batchPlay `_obj: "make"` with adjustment descriptors or menu commands.
- Direct pixel adjustments when needed.
- Blend modes on adjustment layers for targeted effects.

## Text
- Create text layer: via `doc.createLayer(LayerKind.TEXT, { contents, fontSize, position, ... })` or batchPlay.
- Edit via `layer.textItem` properties (font, size, color, leading, tracking, etc.).

## Color & Painting
- Set foreground/background: `app.foregroundColor`, `app.backgroundColor`.
- Fill selection or layer: batchPlay fill or `layer` methods.
- Brush / Clone / Healing: hard to fully automate; prefer selection + fill / content-aware fill via batchPlay when possible. For complex retouching, AI can create selections and apply fills/masks.

## Document Operations
- Resize: `doc.resizeImage(...)` or imageSize via batchPlay.
- Crop: `doc.crop(...)`.
- Canvas size, resolution, color mode (`doc.changeMode`).
- Save: `doc.saveAs.psd / jpg / png`.

## Other Useful Features
- Smart Objects: convert layer to smart object for non-destructive filters/transforms.
- Layer Styles (drop shadow, stroke, outer glow): via batchPlay layer effects.
- Paths: for precise vector shapes or as selections.
- History: navigate with `doc.activeHistoryState` for undo-like control.
- Actions: play existing actions from Actions panel if user has recorded useful ones (`app.actionTree`).

## Recommended Workflow for AI
1. Analyze task + available materials/references.
2. Plan high-level steps (import materials as layers, arrange, mask, adjust, add text).
3. Output JSON array of atomic operations that the plugin can execute.
4. Prefer sequences that are reversible (history, masks, adjustment layers).
5. For complex tools not fully in DOM (brush painting, certain generative fill, content-aware), use batchPlay equivalents or approximate with selections + fills.

## Operation JSON Schema (recommended)
```json
{
  "steps": [
    { "action": "importImage", "path": "full/path.png", "name": "Product" },
    { "action": "setLayerProperty", "name": "Product", "property": "opacity", "value": 90 },
    { "action": "transform", "name": "Product", "scale": 80, "rotate": 0, "translate": {"x": 100, "y": 200} },
    { "action": "createSelection", "type": "rectangle", "bounds": [100, 100, 400, 400] },
    { "action": "applyFilter", "name": "Product", "filter": "gaussianBlur", "params": {"radius": 2} },
    { "action": "addText", "content": "Sale", "position": {"x": 500, "y": 100}, "fontSize": 48 },
    { "action": "batchPlay", "descriptor": { "_obj": "..." } }
  ]
}
```

The plugin will implement handlers for common `action` types and fall back to generic `batchPlay` for advanced needs.

This knowledge should be injected into the LLM system prompt so it knows which tools to call and how to structure operations.
