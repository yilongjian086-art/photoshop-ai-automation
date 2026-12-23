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

    const res = await fetch(`${SERVER}/plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, materialPath, referencePath })
    });
    const plan = await res.json();

    setProgress(40);
    setStatus("正在执行操作...");
    log(`计划就绪，共 ${plan.steps?.length || 0} 步`);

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

async function executeStep(step, doc) {
  const findLayer = (name) => doc.layers.find(l => l.name === name);

  switch (step.action) {
    case "importImage":
      log(`导入素材: ${step.name || step.path}`);
      // Real implementation would use place or open+copy here
      break;

    case "transform": {
      const layer = findLayer(step.name);
      if (layer) {
        if (step.scale) await layer.scale(step.scale, step.scale);
        if (step.rotate) await layer.rotate(step.rotate);
        if (step.translate) await layer.translate(step.translate.x || 0, step.translate.y || 0);
        log(`变换完成: ${step.name}`);
      }
      break;
    }

    case "setLayerProperty": {
      const layer = findLayer(step.name);
      if (layer && step.property) {
        layer[step.property] = step.value;
        log(`设置 ${step.name}.${step.property} = ${step.value}`);
      }
      break;
    }

    case "createSelection":
      if (step.type === "rectangle" && step.bounds) {
        const [l, t, r, b] = step.bounds;
        await doc.selection.selectRectangle({ left: l, top: t, right: r, bottom: b });
        log("已创建矩形选区");
      }
      break;

    case "applyFilter": {
      const layer = findLayer(step.name);
      if (layer && step.filter === "gaussianBlur") {
        await layer.applyGaussianBlur(step.params?.radius || 1);
        log(`已应用高斯模糊: ${step.params?.radius || 1}`);
      }
      break;
    }

    case "addText": {
      const textLayer = await doc.createLayer({
        name: step.content?.slice(0, 20) || "Text",
        kind: constants.LayerKind.TEXT
      });
      if (textLayer.textItem) {
        textLayer.textItem.contents = step.content || "Text";
        textLayer.textItem.fontSize = step.fontSize || 24;
        if (step.position) {
          textLayer.textItem.position = [step.position.x || 0, step.position.y || 0];
        }
      }
      log(`已添加文字: ${step.content}`);
      break;
    }

    case "batchPlay":
      if (step.descriptor) {
        await action.batchPlay([step.descriptor], {});
        log("已执行 batchPlay");
      }
      break;

    default:
      log(`未知操作: ${step.action}`);
  }
}
