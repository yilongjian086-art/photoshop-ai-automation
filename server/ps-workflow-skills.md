# Photoshop 工作流 Skills（从开始到结束 + 多画板）

本文件教导 AI 如何完成一个完整的 Photoshop 项目工作流，从启动/新建文档到最终保存导出，并支持多画板项目。

---

## 1. 单张图完整工作流（从开始到结束）

### 阶段 1：项目启动 / 新建文档
1. 检查是否已有打开的文档
2. 若无，新建文档（指定宽度、高度、分辨率、颜色模式）
3. 设置画布大小与图像大小
4. 设置背景色或透明

### 阶段 2：导入素材
1. 扫描素材文件夹
2. 按任务顺序导入图片为图层（place）
3. 命名图层便于后续引用
4. 可选：转为智能对象

### 阶段 3：排版与变换
1. 按要求缩放、旋转、移动图层
2. 对齐到画板中心/边缘/指定位置
3. 调整层级顺序
4. 必要时创建选区并添加蒙版

### 阶段 4：色彩与效果
1. 添加调整图层（非破坏）
2. 应用滤镜（优先在智能对象上）
3. 添加图层样式（投影、描边等）

### 阶段 5：文字排版
1. 按要求添加标题、副标题、价格等文字
2. 设置字体、字号、对齐、字间距、颜色
3. 精确定位

### 阶段 6：装饰与完善
1. 用钢笔绘制装饰路径或裁剪区域
2. 路径转选区或描边
3. 检查整体对齐与间距

### 阶段 7：检查与修正
1. 截图自检
2. 对照任务要求判断
3. 必要时生成修正步骤并执行

### 阶段 8：保存与导出
1. 保存 PSD 源文件（保留图层）
2. 按需导出 PNG / JPEG / PDF
3. 如有多画板，可分别导出每个画板

---

## 2. 多画板项目工作流

### 画板基本操作
- **创建画板**：指定名称、宽度、高度、位置
- **调整画板尺寸**：按要求修改宽高
- **重命名画板**
- **删除画板**
- **移动画板位置**
- **复制画板**（含内容或仅尺寸）

### 多画板项目典型流程
1. 新建文档（可先创建第一个画板）
2. 按任务添加多个画板（例如：主图、详情、价格、封面等）
3. 为每个画板设置正确尺寸（按平台规范：电商主图 800x800、海报 1080x1920 等）
4. 在各画板内独立排版（导入素材、文字、效果）
5. 可使用共享图层或复制内容到其他画板
6. 逐个画板检查
7. 保存并按画板导出

### 常见画板尺寸参考
| 用途 | 宽度 | 高度 |
|------|------|------|
| 电商主图 | 800 | 800 |
| 电商详情 | 750 | 1000+ |
| 微博海报 | 1080 | 1920 |
| 朋友圈 | 1080 | 1080 |
| 封面 | 1920 | 1080 |
| A4 打印 | 2480 | 3508 |
| 海报竖版 | 1080 | 1350 |

---

## 3. 可用操作（扩展）

### 文档与画板
- `createDocument`：width, height, resolution, name, backgroundColor
- `createArtboard`：name, width, height, x, y
- `resizeArtboard`：name, width, height
- `renameArtboard`：oldName, newName
- `deleteArtboard`：name
- `selectArtboard`：name

### 导出
- `saveDocument`：path, format (psd)
- `exportArtboard`：name, path, format (png/jpg)
- `exportAllArtboards`：folder, format

---

## 4. 多画板项目 JSON 示例

```json
{
  "steps": [
    { "action": "createDocument", "name": "电商套图", "width": 800, "height": 800, "resolution": 72 },
    { "action": "createArtboard", "name": "主图", "width": 800, "height": 800, "x": 0, "y": 0 },
    { "action": "createArtboard", "name": "详情", "width": 750, "height": 1200, "x": 900, "y": 0 },
    { "action": "createArtboard", "name": "价格", "width": 800, "height": 800, "x": 1750, "y": 0 },
    { "action": "selectArtboard", "name": "主图" },
    { "action": "importImage", "path": "product.png", "name": "Product" },
    { "action": "transform", "name": "Product", "scale": 80 },
    { "action": "addText", "content": "品牌名", "fontSize": 48, "alignment": "center", "position": {"x": 400, "y": 60} },
    { "action": "selectArtboard", "name": "详情" },
    { "action": "importImage", "path": "detail.png", "name": "Detail" },
    { "action": "saveDocument", "path": "project.psd" },
    { "action": "exportAllArtboards", "folder": "./export", "format": "png" }
  ]
}
```

---

## 5. AI 应遵循的完整项目流程

1. **理解任务**：单图还是多画板？各画板用途与尺寸？
2. **创建文档与画板**：按要求建立结构
3. **逐画板排版**：导入素材 → 变换 → 文字 → 效果
4. **自检修正**：每个画板或整体截图检查
5. **保存导出**：PSD 源文件 + 按画板导出图片

---

本工作流 Skills 应与其他 Skills 一起注入系统提示，使 AI 能自动完成从开始到结束的完整项目，并正确管理多个画板。
