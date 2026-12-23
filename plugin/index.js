const { entrypoints } = require("uxp");
const photoshop = require("photoshop");
const { app, action, constants } = photoshop;

const SERVER = "http://127.0.0.1:3000";

entrypoints.setup({
  panels: {
    aiAutomationPanel: {
      show() {
        // panel shown
      }
    }
  }
});

document.getElementById("runBtn").addEventListener("click", async () => {
  const prompt = document.getElementById("prompt").value;
  const materialPath = document.getElementById("materialPath").value;
  const provider = document.getElementById("provider").value;
  const status = document.getElementById("status");

  status.textContent = "正在规划中...";

  try {
    const res = await fetch(`${SERVER}/plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, materialPath, provider })
    });
    const plan = await res.json();

    status.textContent = "正在执行排版...";
    await executePlan(plan);

    status.textContent = "完成！";
  } catch (e) {
    status.textContent = "错误: " + e.message;
    console.error(e);
  }
});

async function executePlan(plan) {
  // TODO: 根据 plan JSON 在 Photoshop 中创建图层、放置图片、添加文字
  // 示例：创建新文档或在当前文档操作
  console.log("Plan received:", plan);
  // 后续实现 photoshop API 调用
}
