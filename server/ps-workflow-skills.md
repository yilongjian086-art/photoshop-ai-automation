# Photoshop 工作流 Skills（从开始到结束 + 多画板 + 海外电商）

本文件教导 AI 如何完成一个完整的 Photoshop 项目工作流，从启动/新建文档到最终保存导出，并支持多画板项目与海外电商规范。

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
4. 设置混合模式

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

## 2. 海外电商做图规范（亚马逊等）

### 亚马逊 Amazon
| 类型 | 宽度 | 高度 | 要求 |
|------|------|------|------|
| 主图 Main | 1000 | 1000 | 最小 1000px，推荐 2000x2000，白底，产品占 85%+ |
| 主图高清 | 2000 | 2000 | 白底，无文字无 Logo，产品居中 |
| 附加图 | 1000 | 1000 | 可有文字、场景、细节 |
| A+ 模块 | 970 | 600 | 品牌故事、对比表 |
| A+ 宽屏 | 1464 | 600 | 大图模块 |
| 视频封面 | 1920 | 1080 | 16:9 |

**亚马逊主图规则**：
- 纯白背景（RGB 255,255,255）
- 产品占画面 85% 以上
- 无文字、无 Logo、无水印、无边框
- 不允许模特、人体、包装盒（除非是产品本身）
- JPEG 或 TIFF，sRGB

### eBay
| 类型 | 宽度 | 高度 |
|------|------|------|
| 主图 | 1600 | 1600 |
| 推荐 | 2000 | 2000 |

### Etsy
| 类型 | 宽度 | 高度 |
|------|------|------|
| 主图 | 2000 | 2000 |
| 店铺 Banner | 3360 | 840 |

### Shopify / 独立站
| 类型 | 宽度 | 高度 |
|------|------|------|
| 产品图 | 2048 | 2048 |
| Banner | 1920 | 600 |
| 社交分享 | 1200 | 630 |

### 其他平台
| 平台 | 主图 | 备注 |
|------|------|------|
| Walmart | 2000x2000 | 白底 |
| Target | 1500x1500 | 白底 |
| AliExpress | 800x800 | 可有文字 |
| Shopee | 800x800 | 东南亚 |
| Lazada | 800x800 | 东南亚 |

### 海外电商做图常见需求
- **主图**：白底、产品居中、无文字、高清
- **附加图**：场景、细节、尺寸对比、使用场景、包装清单
- **A+ / 品牌页**：品牌故事、产品对比、特点图标
- **尺寸图**：产品尺寸标注、对比参考物
- **人物模特图**：使用场景展示（主图通常不允许）

---

## 3. 多画板项目工作流

### 画板基本操作
- 创建画板、调整尺寸、重命名、删除、移动、复制

### 常见画板尺寸参考（国内 + 海外）
| 用途 | 宽度 | 高度 |
|------|------|------|
| 亚马逊主图 | 2000 | 2000 |
| 亚马逊附加 | 2000 | 2000 |
| 亚马逊 A+ | 970 | 600 |
| eBay 主图 | 1600 | 1600 |
| Shopify 产品 | 2048 | 2048 |
| 电商主图（国内） | 800 | 800 |
| 详情页 | 750 | 1000+ |
| 海报竖版 | 1080 | 1920 |
| A4 打印 | 2480 | 3508 |

---

## 4. 可用操作（扩展）

### 文档与画板
- `createDocument`、`createArtboard`、`resizeArtboard`、`renameArtboard`、`selectArtboard`、`deleteArtboard`

### 滤镜
- `applyFilter`：gaussianBlur, highPass, unsharpMask, addNoise, motionBlur

### 混合模式
- `setBlendMode`：name, mode (normal, multiply, screen, overlay, softLight, hardLight, colorDodge, colorBurn, darken, lighten, difference, exclusion, hue, saturation, color, luminosity)

### 导出
- `saveDocument`、`exportArtboard`、`exportAllArtboards`

---

## 5. 海外电商多画板示例

```json
{
  "steps": [
    { "action": "createDocument", "name": "Amazon Listing", "width": 2000, "height": 2000, "resolution": 72 },
    { "action": "createArtboard", "name": "Main", "width": 2000, "height": 2000, "x": 0, "y": 0 },
    { "action": "createArtboard", "name": "Lifestyle", "width": 2000, "height": 2000, "x": 2200, "y": 0 },
    { "action": "createArtboard", "name": "APlus", "width": 970, "height": 600, "x": 4400, "y": 0 },
    { "action": "selectArtboard", "name": "Main" },
    { "action": "importImage", "path": "product.png", "name": "Product" },
    { "action": "transform", "name": "Product", "scale": 85 },
    { "action": "setLayerProperty", "name": "Product", "property": "blendMode", "value": "normal" },
    { "action": "saveDocument", "path": "amazon.psd" }
  ]
}
```

---

## 6. AI 应遵循的完整项目流程

1. **理解任务**：平台（亚马逊/eBay/Shopify 等）？主图还是套图？
2. **创建文档与画板**：按平台规范设置尺寸
3. **逐画板排版**：主图白底无文字，附加图可有场景与文字
4. **自检修正**：检查是否符合平台规则
5. **保存导出**：PSD + 按画板导出

---

本工作流 Skills 应与其他 Skills 一起注入系统提示。
