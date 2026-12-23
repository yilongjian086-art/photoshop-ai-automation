const { entrypoints } = require("uxp");
const photoshop = require("photoshop");
const { app, action, constants, core } = photoshop;

const SERVER = "http://127.0.0.1:3000";

entrypoints.setup({
  panels: {
    aiAutomationPanel: {
      show() {}
    }
  }
});

document.getElementById("runBtn").addEventListener("click", async () => {
  const prompt = document.getElementById("prompt").value;
  const materialPath = document.getElementById("materialPath").value;
  const status = document.getElementById("status");

  status.textContent = "正在规划中...";

  try {
    const res = await fetch(`${SERVER}/plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, materialPath })
    });
    const plan = await res.json();

    status.textContent = "正在执行操作...";
    await executePlan(plan);

    status.textContent = "完成！";
  } catch (e) {
    status.textContent = "错误: " + e.message;
    console.error(e);
  }
});

async function executePlan(plan) {
  if (!plan.steps || !Array.isArray(plan.steps)) {
    console.log("No steps in plan", plan);
    return;
  }

  await core.executeAsModal(async () => {
    const doc = app.activeDocument;
    if (!doc) {
      await app.documents.add({ width: 1080, height: 1350, resolution: 72 });
    }

    for (const step of plan.steps) {
      try {
        await executeStep(step, doc);
      } catch (err) {
        console.error("Step failed:", step, err);
      }
    }
  }, { commandName: "AI Automation" });
}

async function executeStep(step, doc) {
  const layers = doc.layers;
  const findLayer = (name) => layers.find(l => l.name === name);

  switch (step.action) {
    case "importImage":
      // Placeholder: in real implementation use place or open + copy
      console.log("Import:", step.path, "as", step.name);
      // TODO: implement actual place/import via UXP storage + place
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
      if (layer && step.property) {
        layer[step.property] = step.value;
      }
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
      if (layer && step.filter === "gaussianBlur") {
        await layer.applyGaussianBlur(step.params?.radius || 1);
      }
      // Add more filter cases as needed
      break;
    }

    case "addText":
      // Placeholder for text creation
      console.log("Add text:", step.content, step.position);
      break;

    case "batchPlay":
      if (step.descriptor) {
        await action.batchPlay([step.descriptor], {});
      }
      break;

    default:
      console.log("Unknown action:", step.action);
  }
}
