const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const PORT = 3000;

// 素材扫描
app.post('/materials/scan', async (req, res) => {
  const { folder } = req.body;
  if (!folder || !await fs.pathExists(folder)) {
    return res.status(400).json({ error: 'Invalid folder' });
  }
  const files = await fs.readdir(folder);
  const images = files.filter(f => /\.(png|jpg|jpeg|webp|psd)$/i.test(f))
    .map(f => path.join(folder, f));
  res.json({ images });
});

// 排版规划（调用 LLM）
app.post('/plan', async (req, res) => {
  const { prompt, materialPath, provider } = req.body;

  // TODO: 调用对应 AI provider 生成排版 JSON
  // 示例返回结构
  const plan = {
    document: { width: 1080, height: 1350 },
    layers: [
      { type: 'background', color: '#ffffff' },
      { type: 'image', source: 'material', keyword: '产品', position: { x: 100, y: 200 } },
      { type: 'text', content: '产品标题', position: { x: 540, y: 100 }, fontSize: 48 }
    ],
    materialsNeeded: ['产品', '背景']
  };

  // 如果有素材路径，先扫描
  if (materialPath) {
    try {
      const scan = await axios.post(`http://127.0.0.1:${PORT}/materials/scan`, { folder: materialPath });
      plan.availableMaterials = scan.data.images;
    } catch (e) {}
  }

  res.json(plan);
});

// 生成图片（代理到各种 AI）
app.post('/generate', async (req, res) => {
  const { prompt, provider, ...options } = req.body;
  // TODO: 根据 provider 调用 OpenAI / ComfyUI / etc.
  res.json({ message: 'Generate endpoint - to be implemented', prompt, provider });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Bridge server running at http://127.0.0.1:${PORT}`);
});
