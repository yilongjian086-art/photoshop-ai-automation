const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const PORT = 3000;

// Load full tools knowledge (read from file in real deployment)
let PS_TOOLS_KNOWLEDGE = '';
try {
  PS_TOOLS_KNOWLEDGE = fs.readFileSync(path.join(__dirname, 'ps-tools-knowledge.md'), 'utf8');
} catch (e) {
  PS_TOOLS_KNOWLEDGE = 'Use Photoshop DOM and batchPlay for non-destructive editing.';
}

app.post('/materials/scan', async (req, res) => {
  const { folder } = req.body;
  if (!folder || !await fs.pathExists(folder)) {
    return res.status(400).json({ error: 'Invalid folder' });
  }
  const files = await fs.readdir(folder);
  const images = files
    .filter(f => /\.(png|jpg|jpeg|webp|psd|tif|tiff)$/i.test(f))
    .map(f => ({
      name: f,
      path: path.join(folder, f)
    }));
  res.json({ images, count: images.length });
});

app.post('/plan', async (req, res) => {
  const { prompt, materialPath, referencePath, provider = 'ollama' } = req.body;

  let materials = [];
  if (materialPath) {
    try {
      const scan = await axios.post(`http://127.0.0.1:${PORT}/materials/scan`, { folder: materialPath });
      materials = scan.data.images || [];
    } catch (e) {}
  }

  // System prompt that injects full PS tools knowledge
  const systemPrompt = `${PS_TOOLS_KNOWLEDGE}\n\nYou are controlling Photoshop. Output ONLY a valid JSON object with a "steps" array. Prefer non-destructive operations.`;

  // TODO: Replace with real LLM call (Ollama / OpenAI / etc.)
  // Example: const llmResponse = await callLLM(systemPrompt, userMessage);

  // Richer example plan that demonstrates more tools
  const plan = {
    summary: "Demo plan using multiple Photoshop tools based on knowledge base",
    materialsFound: materials.length,
    materials: materials.slice(0, 5).map(m => m.name),
    steps: [
      {
        action: "importImage",
        path: materials[0]?.path || "",
        name: materials[0]?.name?.replace(/\.[^.]+$/, '') || "BaseLayer"
      },
      {
        action: "transform",
        name: materials[0]?.name?.replace(/\.[^.]+$/, '') || "BaseLayer",
        scale: 90,
        translate: { x: 50, y: 30 }
      },
      {
        action: "createSelection",
        type: "rectangle",
        bounds: [80, 80, 600, 800]
      },
      {
        action: "applyFilter",
        name: materials[0]?.name?.replace(/\.[^.]+$/, '') || "BaseLayer",
        filter: "gaussianBlur",
        params: { radius: 0.8 }
      },
      {
        action: "addText",
        content: "AI Edited",
        position: { x: 100, y: 60 },
        fontSize: 36,
        color: { red: 255, green: 255, blue: 255 }
      },
      {
        action: "setLayerProperty",
        name: "AI Edited",
        property: "opacity",
        value: 95
      }
    ],
    note: "This is a demo plan. Connect a real LLM to generate dynamic steps using the tools knowledge."
  };

  res.json(plan);
});

app.post('/generate', (req, res) => {
  res.json({ message: 'Image generation is disabled. Pure tool-operation mode only.' });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Bridge server running at http://127.0.0.1:${PORT}`);
  console.log('PS Tools Knowledge loaded from file for AI planning');
});
