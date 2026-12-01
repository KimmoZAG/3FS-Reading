import { requestModules } from "./requests.js";
import { replicaModules } from "./replicas.js";
import { diagnosticModules } from "./diagnosis.js";
import { button, element } from "./ui.js";

const modules = { ...requestModules, ...replicaModules, ...diagnosticModules };
const ids = Object.keys(modules);
const roots = [...document.querySelectorAll("[data-play-sim]")];
const links = [...document.querySelectorAll("[data-play-link]")];
const summaries = [...document.querySelectorAll("[data-play-progress]")];
const start = document.querySelector("[data-play-start]");
const storagePrefix = "3fs-reading.playground.v1.";
let completed = new Set();
let canStore = true;

function renderProgress() {
  for (const summary of summaries) {
    const text = `已完成 ${completed.size} / ${ids.length} 个模块`;
    summary.replaceChildren(
      element("span", {}, canStore ? text : `${text}（当前页面）`),
      element("progress", { max: ids.length, value: completed.size, "aria-label": "互动实验进度" }),
    );
    summary.hidden = false;
  }
  for (const link of links) {
    const done = completed.has(link.dataset.playLink);
    link.toggleAttribute("data-completed", done);
    if (done) link.title = "已完成";
    else link.removeAttribute("title");
  }
  for (const root of roots) {
    const badge = root.querySelector(".play-badge");
    if (badge) badge.hidden = !completed.has(root.dataset.playSim);
  }
  if (start && links.length) {
    const next = links.find((link) => !completed.has(link.dataset.playLink));
    start.href = (next ?? links[0]).href;
    start.textContent = !next ? "复习实验" : completed.size ? "继续下一项" : "开始第一个模块";
  }
}

function readProgress() {
  if (canStore) {
    try {
      completed = new Set(ids.filter((id) => localStorage.getItem(storagePrefix + id) === "1"));
    } catch {
      canStore = false;
    }
  }
  renderProgress();
}

function complete(id) {
  if (completed.has(id)) return;
  completed.add(id);
  try {
    localStorage.setItem(storagePrefix + id, "1");
  } catch {
    canStore = false;
  }
  renderProgress();
}

function mount(root, nextRoot) {
  const id = root.dataset.playSim;
  const model = modules[id];
  const badge = element("span", { class: "play-badge", hidden: "" }, "已完成");
  const controls = element("div", { class: "play-controls", role: "group", "aria-label": "实验操作" });
  const display = element("div", { class: "play-display" });
  const result = element("p", { class: "play-result", role: "status" });
  const header = element("div", { class: "play-goal" }, element("p", {}, element("strong", {}, "目标"), ` ${model.goal}`), badge);
  const footer = element("div", { class: "play-footer" }, button("重做此实验", reset));
  if (nextRoot) {
    footer.append(element("a", { href: `#${nextRoot.dataset.playSim}` }, "下一项"));
  }

  function report(message, tone = "idle") {
    result.textContent = message;
    result.dataset.tone = tone;
  }

  function reset() {
    controls.replaceChildren();
    display.replaceChildren();
    report("");
    model.mount({ controls, display, report, finish: (message) => {
      complete(id);
      report(`达成目标。${message}`, "good");
    } });
  }

  root.replaceChildren(header, controls, display, result, footer);
  reset();
}

if (roots.length || summaries.length) {
  roots.forEach((root, index) => mount(root, roots[index + 1]));
  readProgress();
  window.addEventListener("pageshow", readProgress);
  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key.startsWith(storagePrefix)) readProgress();
  });
}
