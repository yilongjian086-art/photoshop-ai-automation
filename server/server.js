const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const PORT = 3000;

// Load knowledge base (in real use, read from file or embed)
const PS_TOOLS_KNOWLEDGE = `
You are an expert Photoshop operator. You control Photoshop via structured operations, not image generation.
Use the following knowledge to choose the right tools and output executable steps.

Key capabilities:
- Import materials/reference images as layers
- Transform (scale, rotate, translate, free transform)
- Create and modify selections (rectangle, ellipse, expand, feather, inverse)
- Apply masks (prefer non-destructive)
- Apply filters (Gaussian Blur, High Pass, Noise, Dust & Scratches, etc.)
- Create adjustment layers or apply adjustments
- Add and style text layers
- Group layers, set blend modes, opacity, clipping masks
- Use batchPlay for advanced features not in DOM

Always prefer non-destructive workflows (masks, adjustment layers, smart objects).
Output a JSON plan with a "steps" array of operations the plugin can execute.
`;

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

app.post('/plan', async (req, res) => {
  const { prompt, materialPath, provider } = req.body;

  let availableMaterials = [];
  if (materialPath) {
    try {
      const scan = await axios.post(`http://127.0.0.1:${PORT}/materials/scan`, { folder: materialPath });
      availableMaterials = scan.data.images || [];
    } catch (e) {}
  }

  // In production: call LLM (Ollama / OpenAI / etc.) with system prompt = PS_TOOLS_KNOWLEDGE + user prompt + materials list
  // For now return a richer example plan that demonstrates tool usage
  const plan = {
    summary: "Example plan using multiple PS tools",
    availableMaterials,
    steps: [
      { action: "importImage", path: availableMaterials[0] || "placeholder.png", name: "Base" },
      { action: "transform", name: "Base", scale: 100, translate: { x: 0, y: 0 } },
      { action: "createSelection", type: "rectangle", bounds: [100, 100, 500, 500] },
      { action: "applyFilter", name: "Base", filter: "gaussianBlur", params: { radius: 1.5 } },
      { action: "addText", content: "Title", position: { x: 540, y: 80 }, fontSize: 64 },
      { action: "setLayerProperty", name: "Title", property: "opacity", value: 100 }
    ],
    knowledgeUsed: "Injected PS tools knowledge for better tool selection"
  };

  res.json(plan);
});

app.post('/generate', async (req, res) => {
  res.json({ message: 'Generation disabled - pure operation mode' });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Bridge server running at http://127.0.0.1:${PORT}`);
  console.log('PS Tools Knowledge loaded for AI planning');
});
