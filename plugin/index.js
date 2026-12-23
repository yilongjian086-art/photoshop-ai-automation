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
  setProgress(5);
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

    setProgress(20);
    setStatus("正在执行操作...");
    log(`初始计划，共 ${plan.steps?.length || 0} 步`);
    if (plan.error) log(`注意: ${plan.error}`);

    await executePlan(plan);

    for (let round = 0; round < 2 && isRunning; round++) {
      setStatus(`正在检查结果 (第${round + 1}轮)...`);
      log(`开始自检第 ${round + 1} 轮`);

      const snapshot = await captureSnapshot();
      const layersInfo = getLayersInfo();

      const reviewRes = await fetch(`${SERVER}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          imageBase64: snapshot,
          currentLayers: layersInfo,
          provider,
          model,
          apiKey
        })
      });
      const review = await reviewRes.json();

      log(`检查结果: ${review.ok ? "通过" : "需要修正"} - ${review.reason || ""}`);

      if (review.ok || !review.steps || review.steps.length === 0) {
        log("结果可接受，停止修正");
        break;
      }

      setStatus("正在自动修正...");
      await executePlan({ steps: review.steps });
    }

    setProgress(100);
    setStatus("完成", "success");
    log("全部流程结束");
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

function getLayersInfo() {
  try {
    const doc = app.activeDocument;
    if (!doc) return [];
    return doc.layers.map(l => ({
      name: l.name,
      visible: l.visible,
      opacity: l.opacity,
      kind: l.kind,
      blendMode: l.blendMode
    })).slice(0, 20);
  } catch (e) {
    return [];
  }
}

async function captureSnapshot() {
  try {
    const doc = app.activeDocument;
    if (!doc) return null;

    const tempFolder = await fs.getTemporaryFolder();
    const tempFile = await tempFolder.createFile("snapshot.png", { overwrite: true });

    await core.executeAsModal(async () => {
      await action.batchPlay([
        {
          _obj: "export",
          as: { _obj: "PNGFormat" },
          in: { _path: tempFile.nativePath, _kind: "local" },
          copy: true
        }
      ], {});
    }, { commandName: "Capture Snapshot" });

    const arrayBuffer = await tempFile.read({ format: require("uxp").storage.formats.binary });
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
    log("已截取当前画面");
    return base64;
  } catch (err) {
    log(`截图失败: ${err.message}`);
    return null;
  }
}

async function executePlan(plan) {
  if (!plan.steps || !Array.isArray(plan.steps)) {
    log("无有效步骤");
    return;
  }

  await core.executeAsModal(async () => {
    const total = plan.steps.length;
    for (let i = 0; i < total; i++) {
      if (!isRunning) {
        log("已中断");
        break;
      }
      const step = plan.steps[i];
      log(`步骤 ${i + 1}/${total}: ${step.action}`);
      try {
        await executeStep(step);
      } catch (err) {
        log(`步骤失败: ${step.action} - ${err.message}`);
      }
    }
  }, { commandName: "AI Automation" });
}

async function placeImage(filePath, layerName) {
  try {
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
    try {
      await app.open(filePath);
      log(`已打开文件: ${filePath}`);
    } catch (e2) {
      log(`打开也失败: ${e2.message}`);
    }
  }
}

function applyTextStyle(textItem, step) {
  if (!textItem) return;
  if (step.content !== undefined) textItem.contents = step.content;
  if (step.fontSize) textItem.fontSize = step.fontSize;
  if (step.font) textItem.font = step.font;
  if (step.tracking !== undefined) textItem.tracking = step.tracking;
  if (step.leading !== undefined) textItem.leading = step.leading;
  if (step.alignment) {
    const map = { left: constants.Justification.LEFT, center: constants.Justification.CENTER, right: constants.Justification.RIGHT };
    textItem.justification = map[step.alignment] || constants.Justification.LEFT;
  }
  if (step.position) {
    textItem.position = [step.position.x || 0, step.position.y || 0];
  }
  if (step.color) {
    const c = new app.SolidColor();
    c.rgb.red = step.color.red ?? 0;
    c.rgb.green = step.color.green ?? 0;
    c.rgb.blue = step.color.blue ?? 0;
    textItem.color = c;
  }
}

async function createPath(step) {
  if (!step.points || step.points.length < 2) return;

  const points = step.points.map(p => {
    const anchor = [p.x, p.y];
    const left = p.leftDirection || anchor;
    const right = p.rightDirection || anchor;
    return {
      _obj: "pathPoint",
      anchor: { _obj: "point", horizontal: anchor[0], vertical: anchor[1] },
      leftDirection: { _obj: "point", horizontal: left[0], vertical: left[1] },
      rightDirection: { _obj: "point", horizontal: right[0], vertical: right[1] },
      pointType: { _enum: "pointType", _value: (p.leftDirection || p.rightDirection) ? "smooth" : "corner" }
    };
  });

  await action.batchPlay([
    {
      _obj: "set",
      _target: [{ _ref: "path", _property: "workPath" }],
      to: {
        _obj: "pathClass",
        pathComponents: [
          {
            _obj: "pathComponent",
            shapeOperation: { _enum: "shapeOperation", _value: "add" },
            subpathListKey: [
              {
                _obj: "subpathsList",
                closedSubpath: step.closed !== false,
                points
              }
            ]
          }
        ]
      }
    }
  ], {});

  if (step.name) {
    await action.batchPlay([
      {
        _obj: "duplicate",
        _target: [{ _ref: "path", _property: "workPath" }],
        name: step.name
      }
    ], {});
  }
  log(`已创建路径: ${step.name || "Work Path"}`);
}

const BLEND_MODES = {
  normal: constants.BlendMode.NORMAL,
  multiply: constants.BlendMode.MULTIPLY,
  screen: constants.BlendMode.SCREEN,
  overlay: constants.BlendMode.OVERLAY,
  softLight: constants.BlendMode.SOFTLIGHT,
  hardLight: constants.BlendMode.HARDLIGHT,
  colorDodge: constants.BlendMode.COLORDODGE,
  colorBurn: constants.BlendMode.COLORBURN,
  darken: constants.BlendMode.DARKEN,
  lighten: constants.BlendMode.LIGHTEN,
  difference: constants.BlendMode.DIFFERENCE,
  exclusion: constants.BlendMode.EXCLUSION,
  hue: constants.BlendMode.HUE,
  saturation: constants.BlendMode.SATURATION,
  color: constants.BlendMode.COLOR,
  luminosity: constants.BlendMode.LUMINOSITY
};

async function executeStep(step) {
  const doc = app.activeDocument;
  const findLayer = (name) => doc ? doc.layers.find(l => l.name === name) : null;

  switch (step.action) {
    case "createDocument":
      await app.documents.add({
        width: step.width || 1080,
        height: step.height || 1350,
        resolution: step.resolution || 72,
        mode: "RGBColorMode",
        name: step.name || "Untitled"
      });
      log(`已创建文档: ${step.name || "Untitled"} (${step.width}x${step.height})`);
      break;

    case "createArtboard":
      await action.batchPlay([
        {
          _obj: "make",
          _target: [{ _ref: "artboardSection" }],
          using: {
            _obj: "artboardSection",
            name: step.name || "Artboard",
            artboardRect: {
              _obj: "rectangle",
              top: step.y || 0,
              left: step.x || 0,
              bottom: (step.y || 0) + (step.height || 800),
              right: (step.x || 0) + (step.width || 800)
            }
          }
        }
      ], {});
      log(`已创建画板: ${step.name} (${step.width}x${step.height})`);
      break;

    case "resizeArtboard":
      await action.batchPlay([
        {
          _obj: "set",
          _target: [{ _ref: "artboardSection", _name: step.name }],
          to: {
            _obj: "artboardSection",
            artboardRect: {
              _obj: "rectangle",
              top: 0,
              left: 0,
              bottom: step.height || 800,
              right: step.width || 800
            }
          }
        }
      ], {});
      log(`已调整画板尺寸: ${step.name}`);
      break;

    case "renameArtboard":
      await action.batchPlay([
        {
          _obj: "set",
          _target: [{ _ref: "artboardSection", _name: step.oldName }],
          to: { _obj: "artboardSection", name: step.newName }
        }
      ], {});
      log(`已重命名画板: ${step.oldName} → ${step.newName}`);
      break;

    case "selectArtboard":
      await action.batchPlay([
        {
          _obj: "select",
          _target: [{ _ref: "artboardSection", _name: step.name }]
        }
      ], {});
      log(`已选择画板: ${step.name}`);
      break;

    case "deleteArtboard":
      await action.batchPlay([
        {
          _obj: "delete",
          _target: [{ _ref: "artboardSection", _name: step.name }]
        }
      ], {});
      log(`已删除画板: ${step.name}`);
      break;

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

    case "setBlendMode": {
      const layer = findLayer(step.name);
      if (layer && step.mode) {
        const mode = BLEND_MODES[step.mode] || constants.BlendMode.NORMAL;
        layer.blendMode = mode;
        log(`已设置混合模式: ${step.name} → ${step.mode}`);
      }
      break;
    }

    case "convertToSmartObject": {
      const layer = findLayer(step.name);
      if (layer) {
        await action.batchPlay([
          {
            _obj: "newPlacedLayer",
            _target: [{ _ref: "layer", _name: step.name }]
          }
        ], {});
        log(`已转为智能对象: ${step.name}`);
      }
      break;
    }

    case "createLayerMask": {
      const layer = findLayer(step.name);
      if (layer) {
        await action.batchPlay([
          {
            _obj: "make",
            new: { _class: "channel" },
            at: { _ref: "channel", _enum: "channel", _value: "mask" },
            using: { _enum: "userMaskEnabled", _value: step.reveal !== false ? "revealSelection" : "hideSelection" }
          }
        ], {});
        log(`已创建图层蒙版: ${step.name}`);
      }
      break;
    }

    case "applyLayerStyle": {
      const layer = findLayer(step.name);
      if (layer) {
        const style = step.style || "dropShadow";
        const params = step.params || {};
        if (style === "dropShadow") {
          await action.batchPlay([
            {
              _obj: "set",
              _target: [{ _ref: "layer", _name: step.name }],
              to: {
                _obj: "layer",
                layerEffects: {
                  _obj: "layerEffects",
                  dropShadow: {
                    _obj: "dropShadow",
                    enabled: true,
                    opacity: { _unit: "percentUnit", _value: params.opacity || 75 },
                    distance: { _unit: "pixelsUnit", _value: params.distance || 5 },
                    size: { _unit: "pixelsUnit", _value: params.size || 5 }
                  }
                }
              }
            }
          ], {});
        }
        log(`已应用图层样式: ${style}`);
      }
      break;
    }

    case "createSelection":
      if (step.type === "rectangle" && step.bounds && doc) {
        const [l, t, r, b] = step.bounds;
        await doc.selection.selectRectangle({ left: l, top: t, right: r, bottom: b });
      }
      break;

    case "applyFilter": {
      const layer = findLayer(step.name);
      if (!layer) break;
      const p = step.params || {};
      if (step.filter === "gaussianBlur") {
        await layer.applyGaussianBlur(p.radius || 1);
        log(`高斯模糊: ${p.radius || 1}`);
      } else if (step.filter === "highPass") {
        await layer.applyHighPass(p.radius || 1);
        log(`高反差保留: ${p.radius || 1}`);
      } else if (step.filter === "unsharpMask") {
        await action.batchPlay([
          {
            _obj: "unsharpMask",
            amount: { _unit: "percentUnit", _value: p.amount || 100 },
            radius: { _unit: "pixelsUnit", _value: p.radius || 1 },
            threshold: p.threshold || 0
          }
        ], {});
        log("USM 锐化");
      } else if (step.filter === "addNoise") {
        await action.batchPlay([
          {
            _obj: "addNoise",
            amount: { _unit: "percentUnit", _value: p.amount || 5 },
            distribution: { _enum: "distribution", _value: "gaussian" },
            monochromatic: p.monochromatic !== false
          }
        ], {});
        log("添加杂色");
      } else if (step.filter === "motionBlur") {
        await action.batchPlay([
          {
            _obj: "motionBlur",
            angle: p.angle || 0,
            distance: { _unit: "pixelsUnit", _value: p.distance || 10 }
          }
        ], {});
        log("动感模糊");
      }
      break;
    }

    case "createAdjustmentLayer": {
      const type = step.type || "brightnessContrast";
      await action.batchPlay([
        {
          _obj: "make",
          _target: [{ _ref: "adjustmentLayer" }],
          using: { _obj: "adjustmentLayer", type: { _obj: type } }
        }
      ], {});
      const adj = app.activeDocument.activeLayers[0];
      if (adj && step.name) adj.name = step.name;
      break;
    }

    case "addText": {
      if (!doc) break;
      const textLayer = await doc.createLayer({
        name: (step.content || "Text").slice(0, 20),
        kind: constants.LayerKind.TEXT
      });
      applyTextStyle(textLayer.textItem, step);
      log(`已添加文字: ${step.content}`);
      break;
    }

    case "setTextStyle": {
      const layer = findLayer(step.name);
      if (layer && layer.textItem) {
        applyTextStyle(layer.textItem, step);
        log(`已更新文字样式: ${step.name}`);
      }
      break;
    }

    case "createPath":
      await createPath(step);
      break;

    case "pathToSelection":
      await action.batchPlay([
        {
          _obj: "set",
          _target: [{ _ref: "channel", _property: "selection" }],
          to: { _ref: "path", _enum: "ordinal", _value: "targetEnum" }
        }
      ], {});
      log("路径已转为选区");
      break;

    case "strokePath":
      await action.batchPlay([
        {
          _obj: "stroke",
          _target: [{ _ref: "path", _enum: "ordinal", _value: "targetEnum" }]
        }
      ], {});
      log("已描边路径");
      break;

    case "saveDocument":
      if (doc && step.path) {
        await doc.saveAs.psd(step.path);
        log(`已保存: ${step.path}`);
      }
      break;

    case "batchPlay":
      if (step.descriptor) await action.batchPlay([step.descriptor], {});
      break;

    default:
      log(`未知操作: ${step.action}`);
  }
}
