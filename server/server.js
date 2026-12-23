const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const PORT = 3000;

let PS_TOOLS_KNOWLEDGE = '';
let PS_SKILLS = '';
let PS_WORKFLOW = '';
try {
  PS_TOOLS_KNOWLEDGE = fs.readFileSync(path.join(__dirname, 'ps-tools-knowledge.md'), 'utf8');
} catch (e) {}
try {
  PS_SKILLS = fs.readFileSync(path.join(__dirname, 'ps-skills.md'), 'utf8');
} catch (e) {}
try {
  PS_WORKFLOW = fs.readFileSync(path.join(__dirname, 'ps-workflow-skills.md'), 'utf8');
} catch (e) {}

const FULL_SYSTEM_KNOWLEDGE = `${PS_SKILLS}\n\n---\n\n${PS_WORKFLOW}\n\n---\n\n${PS_TOOLS_KNOWLEDGE}`;

async function callLLM(provider, apiKey, model, systemPrompt, userMessage, imageBase64 = null) {
  const messages = [
    { role: 'system', content: systemPrompt }
  ];

  let userContent = userMessage;
  if (imageBase64) {
    if (provider === 'openai') {
      userContent = [
        { type: 'text', text: userMessage },
        { type: 'image_url', image_url: { url: `data:image/png;base64,${imageBase64}` } }
      ];
    } else if (provider === 'ollama') {
      userContent = userMessage;
    }
  }

  const userMsg = { role: 'user', content: userContent };
  if (provider === 'ollama' && imageBase64) {
    userMsg.images = [imageBase64];
  }
  messages.push(userMsg);

  if (provider === 'ollama') {
    const res = await axios.post('http://127.0.0.1:11434/api/chat', {
      model: model || 'llama3.2-vision',
      messages,
      stream: false,
      format: 'json'
    }, { timeout: 180000 });
    return res.data.message?.content || '';
  }

  if (provider === 'openai') {
    const res = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: model || 'gpt-4o-mini',
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.2
    }, {
      headers: { Authorization: `Bearer ${apiKey}` },
      timeout: 120000
    });
    return res.data.choices?.[0]?.message?.content || '';
  }

  throw new Error('Unsupported provider');
}

function parseJSON(text) {
  try { return JSON.parse(text); } catch (e) {
    const m = text.match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : null;
  }
}

app.post('/materials/scan', async (req, res) => {
  const { folder } = req.body;
  if (!folder || !await fs.pathExists(folder)) return res.status(400).json({ error: 'Invalid folder' });
  const files = await fs.readdir(folder);
  const images = files.filter(f => /\.(png|jpg|jpeg|webp|psd|tif|tiff)$/i.test(f))
    .map(f => ({ name: f, path: path.join(folder, f) }));
  res.json({ images, count: images.length });
});

app.post('/plan', async (req, res) => {
  const { prompt, materialPath, referencePath, provider = 'ollama', apiKey = '', model = '' } = req.body;

  let materials = [];
  if (materialPath) {
    try {
      const scan = await axios.post(`http://127.0.0.1:${PORT}/materials/scan`, { folder: materialPath });
      materials = scan.data.images || [];
    } catch (e) {}
  }

  const systemPrompt = `${FULL_SYSTEM_KNOWLEDGE}\n\nYou are an expert Photoshop operator. Output ONLY valid JSON with a "steps" array. Follow the full workflow and artboard skills. Prefer non-destructive operations.`;
  const userMessage = `Task: ${prompt}\n\nMaterials:\n${materials.map(m => `- ${m.name} (${m.path})`).join('\n') || 'None'}\n\nGenerate complete steps from start to finish. Use artboards if multiple sizes or pages are needed.`;

  try {
    const llmText = await callLLM(provider, apiKey, model, systemPrompt, userMessage);
    const plan = parseJSON(llmText);
    if (!plan?.steps) throw new Error('Invalid plan');
    res.json({ summary: plan.summary || 'LLM plan', materialsFound: materials.length, steps: plan.steps });
  } catch (err) {
    res.json({
      summary: 'Fallback',
      error: err.message,
      materialsFound: materials.length,
      steps: [
        { action: 'createDocument', name: 'Project', width: 1080, height: 1350, resolution: 72 },
        { action: 'addText', content: 'AI', position: { x: 80, y: 60 }, fontSize: 40 }
      ]
    });
  }
});

app.post('/review', async (req, res) => {
  const { prompt, imageBase64, currentLayers = [], provider = 'ollama', apiKey = '', model = '' } = req.body;

  const systemPrompt = `${FULL_SYSTEM_KNOWLEDGE}\n\nYou are reviewing a Photoshop result. Check layout, text, artboards, and overall workflow completeness. If not good enough, output correction steps. Always reply with valid JSON.`;

  const userMessage = `Original task: ${prompt}\n\nCurrent layers: ${JSON.stringify(currentLayers)}\n\nIs the result good enough? Reply with:\n{\n  "ok": true/false,\n  "reason": "short explanation",\n  "steps": [ ... correction steps if not ok ... ]\n}`;

  try {
    const llmText = await callLLM(provider, apiKey, model, systemPrompt, userMessage, imageBase64);
    const review = parseJSON(llmText);
    if (!review) throw new Error('Bad review JSON');
    res.json(review);
  } catch (err) {
    res.json({ ok: true, reason: 'Review failed, assuming ok', steps: [], error: err.message });
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Bridge server running at http://127.0.0.1:${PORT}`);
  console.log('PS Skills + Workflow + Tools Knowledge loaded');
});
