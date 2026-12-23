const { entrypoints } = require("uxp");
const photoshop = require("photoshop");
const { app, action, constants, core } = photoshop;
const fs = require("uxp").storage.localFileSystem;

const SERVER = "http://127.0.0.1:3000";
let isRunning = false;

entrypoints.setup({
  panels: {
    aiAutomationPanel: { show() {} }
  }
});

document.getElementById("browseMaterialBtn").addEventListener("click", async () => {
  const folder = await fs.getFolder();
  if (folder) {
    document.getElementById("materialPath").value = folder.nativePath || folder.name;
    log(`素材文件夹: ${folder.name}`);
  }
});

document.getElementById("browseRefBtn").addEventListener("click", async () => {
  const folder = await fs.getFolder();
  if (folder) {
    document.getElementById("referencePath").value = folder.nativePath || folder.name;
    log(`参考图文件夹: ${folder.name}`);
  }
});

document.getElementById("runBtn").addEventListener("click", async () => {
  if (isRunning) return;
  const prompt = document.getElementById("prompt").value.trim();
  if (!prompt) {
    setStatus("请先输入任务描述", "warn");
    return;
  }

  isRunning = true;
  document.getElementById("runBtn").disabled = true;
  document.getElementById("stopBtn").disabled = false;
  setProgress(10);
  setStatus("正在规划...");
  log("开始规划");

  try {
    const materialPath = document.getElementById("materialPath").value;
    const referencePath = document.getElementById("referencePath").value;
    const provider = document.getElementById("provider").value;
    const model = document.getElementById("model").value;
    const apiKey = document.getElementById("apiKey").value;

    const res = await fetch(`${SERVER}/plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, materialPath, referencePath, provider, model, apiKey })
    });
    const plan = await res.json();

    setProgress(40);
    setStatus("正在执行操作...");
    log(`计划就绪，共 ${plan.steps?.length || 0} 步`);
    if (plan.error) log(`注意: ${plan.error}`);

    await executePlan(plan);

    setProgress(100);
    setStatus("完成", "success");
    log("执行完成");
  } catch (e) {
    setStatus("错误: " + e.message, "error");
    log("错误: " + e.message);
  } finally {
    isRunning = false;
    document.getElementById("runBtn").disabled = false;
    document.getElementById("stopBtn").disabled = true;
  }
});

document.getElementById("stopBtn").addEventListener("click", () => {
  isRunning = false;
  setStatus("已停止", "warn");
  log("用户停止");
});

document.getElementById("clearLogBtn").addEventListener("click", () => {
  document.getElementById("log").innerHTML = "";
});

function setStatus(text, type = "") {
  const el = document.getElementById("status");
  el.textContent = text;
  el.className = "status-box " + type;
}

function setProgress(percent) {
  document.getElementById("progressFill").style.width = percent + "%";
}

function log(msg) {
  const logEl = document.getElementById("log");
  const line = document.createElement("div");
  line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight;
}

async function executePlan(plan) {
  if (!plan.steps || !Array.isArray(plan.steps)) {
    log("无有效步骤");
    return;
  }

  await core.executeAsModal(async () => {
    let doc = app.activeDocument;
    if (!doc) {
      await app.documents.add({ width: 1080, height: 1350, resolution: 72, mode: "RGBColorMode" });
      doc = app.activeDocument;
      log("已创建新文档");
    }

    const total = plan.steps.length;
    for (let i = 0; i < total; i++) {
      if (!isRunning) {
        log("已中断");
        break;
      }
      const step = plan.steps[i];
      log(`步骤 ${i + 1}/${total}: ${step.action}`);
      try {
        await executeStep(step, doc);
      } catch (err) {
        log(`步骤失败: ${step.action} - ${err.message}`);
      }
      setProgress(40 + Math.round((i + 1) / total * 50));
    }
  }, { commandName: "AI Automation" });
}

async function placeImage(filePath, layerName) {
  try {
    const file = await fs.getEntryWithUrl(`file:${filePath}`);
    if (!file) throw new Error('File not accessible');

    // Use batchPlay to place the file
    await action.batchPlay([
      {
        _obj: "placeEvent",
        null: { _path: filePath, _kind: "local" },
        freeTransformCenterState: { _enum: "quadCenterState", _value: "QCSAverage" },
        offset: { _obj: "offset", horizontal: { _unit: "pixelsUnit", _value: 0 }, vertical: { _unit: "pixelsUnit", _value: 0 } }
      }
    ], {});

    const active = app.activeDocument.activeLayers[0];
    if (active && layerName) active.name = layerName;
    log(`已导入: ${layerName || filePath}`);
  } catch (err) {
    log(`导入失败: ${err.message}`);
    // Fallback: try open
    try {
      await app.open(filePath);
      log(`已打开文件: ${filePath}`);
    } catch (e2) {
      log(`打开也失败: ${e2.message}`);
    }
  }
}

async function executeStep(step, doc) {
  const findLayer = (name) => doc.layers.find(l => l.name === name);

  switch (step.action) {
    case "importImage":
      if (step.path) await placeImage(step.path, step.name);
      break;

    case "transform": {
      const layer = findLayer(step.name);
      if (layer) {
        if (step.scale) await layer.scale(step.scale, step.scale);
        if (step.rotate) await layer.rotate(step.rotate);
        if (step.translate) await layer.translate(step.translate.x || 0, step.translate.y || 0);
      }
      break;
    }

    case "setLayerProperty": {
      const layer = findLayer(step.name);
      if (layer && step.property) layer[step.property] = step.value;
      break;
    }

    case "createSelection":
      if (step.type === "rectangle" && step.bounds) {
        const [l, t, r, b] = step.bounds;
        await doc.selection.selectRectangle({ left: l, top: t, right: r, bottom: b });
      }
      break;

    case "applyFilter": {
      const layer = findLayer(step.name);
      if (!layer) break;
      if (step.filter === "gaussianBlur") {
        await layer.applyGaussianBlur(step.params?.radius || 1);
      } else if (step.filter === "highPass") {
        await layer.applyHighPass(step.params?.radius || 1);
      } else if (step.filter === "unsharpMask") {
        // via batchPlay if needed
        log("Unsharp Mask 需要 batchPlay 实现");
      }
      break;
    }

    case "createAdjustmentLayer": {
      const type = step.type || "brightnessContrast";
      await action.batchPlay([
        {
          _obj: "make",
          _target: [{ _ref: "adjustmentLayer" }],
          using: {
            _obj: "adjustmentLayer",
            type: { _obj: type }
          }
        }
      ], {});
      const adj = app.activeDocument.activeLayers[0];
      if (adj && step.name) adj.name = step.name;
      log(`已创建调整图层: ${type}`);
      break;
    }

    case "addText": {
      const textLayer = await doc.createLayer({
        name: (step.content || "Text").slice(0, 20),
        kind: constants.LayerKind.TEXT
      });
      if (textLayer.textItem) {
        textLayer.textItem.contents = step.content || "Text";
        textLayer.textItem.fontSize = step.fontSize || 24;
        if (step.position) {
          textLayer.textItem.position = [step.position.x || 0, step.position.y || 0];
        }
      }
      break;
    }

    case "batchPlay":
      if (step.descriptor) await action.batchPlay([step.descriptor], {});
      break;

    default:
      log(`未知操作: ${step.action}`);
  }
}
