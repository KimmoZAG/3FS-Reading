import { bars, button, flow, log, metrics, select, table } from "./ui.js";

function mountPlacement({ controls, display, report, finish }) {
  const targets = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const roles = ["Head", "Mid", "Tail"];
  const placement = ["A1", "A2", "B1"];
  let offline = false;

  roles.forEach((role, index) => select(controls, `${role} 目标`, targets.map((target) => [target, `节点 ${target[0]} · ${target}`]), placement[index], (value) => {
    placement[index] = value;
    render();
  }));
  const fault = button("模拟节点 A 离线", () => {
    offline = !offline;
    render();
  }, true);
  controls.append(fault);

  function render() {
    const hosts = new Set(placement.map((target) => target[0]));
    const live = new Set(placement.filter((target) => !offline || target[0] !== "A"));
    display.replaceChildren(
      flow(placement.map((target, index) => [roles[index], `${target} · ${live.has(target) ? "可用" : "离线"}`, live.has(target) ? "good" : "warn"]), "副本链及目标状态"),
      metrics([["涉及的节点", hosts.size], ["可用的不同目标", live.size]]),
    );
    fault.textContent = offline ? "恢复节点 A" : "模拟节点 A 离线";
    if (offline && hosts.size === 3) finish("A 离线后，B 和 C 各保留一份副本。不同 target 可以位于同一台节点。");
    else if (new Set(placement).size < 3) report("有角色共用了同一个 target。请选择三个不同的目标。", "warn");
    else if (offline) report(`节点 A 离线后，只剩 ${live.size} 个目标。调整链成员再比较。`, "warn");
    else report("试着让 A、B、C 各承担一个角色，再模拟 A 离线。");
  }

  render();
}

function mountReadBalance({ controls, display, report, finish }) {
  const capacity = 7;
  const requests = 12;
  let policy = "tail";
  let midOnline = true;
  let loads = [0, 0, 0];
  select(controls, "读副本策略", [["tail", "固定到 Tail"], ["round", "在可读目标间轮转"]], policy, (value) => {
    policy = value;
    clearBatch();
  });
  const fault = button("模拟 Mid 离线", () => {
    midOnline = !midOnline;
    clearBatch();
  });
  const send = button("发送 12 次读取", () => {
    const available = policy === "tail" ? [2] : midOnline ? [0, 1, 2] : [0, 2];
    loads = [0, 0, 0];
    for (let index = 0; index < requests; index += 1) loads[available[index % available.length]] += 1;
    render();
    if (policy === "round" && !midOnline) finish("Head 和 Tail 各承担 6 次读取，都在每批 7 次的上限内。");
    else if (loads.some((count) => count > capacity)) report("该批读取超过了一个目标的处理上限。试试在可读副本间轮转。", "warn");
    else report("三个目标平摊了读取。再让 Mid 离线，比较任务如何重分配。", "good");
  }, true);
  controls.append(fault, send);

  function render() {
    fault.textContent = midOnline ? "模拟 Mid 离线" : "恢复 Mid";
    display.replaceChildren(
      bars(loads.map((load, index) => [
        ["Head", "Mid", "Tail"][index], load,
        index === 1 && !midOnline ? "离线" : `${load} / ${capacity}`,
        load > capacity ? "warn" : load > 0 ? "good" : "idle",
      ]), requests, "各存储目标的读取负载"),
    );
  }

  function clearBatch() {
    loads = [0, 0, 0];
    render();
    report("配置已变更。发送新一批读取以计算负载。");
  }

  render();
  report("每个目标一批最多处理 7 次，先试固定到 Tail。");
}

function mountHeadLock({ controls, display, report, finish }) {
  const queue = [];
  const submitted = new Set();
  const confirmed = [];
  let active = null;
  let pendingAcknowledgment = false;
  let sawWaiting = false;
  let headVersion = 1;
  let tailVersion = 1;

  const writers = ["A", "B"].map((client) => button(`客户端 ${client} 发起写入`, () => {
    submitted.add(client);
    queue.push(client);
    sawWaiting ||= Boolean(active) || queue.length > 1;
    render();
    report(active ? `客户端 ${client} 正在等待，Head 的锁仍由 ${active} 持有。` : `客户端 ${client} 的请求已排队。`);
  }));
  const advance = button("Head 取下一笔", () => {
    let message;
    if (!active) {
      active = queue.shift();
      message = `Head 让 ${active} 持锁，chunk 的更新进入链。其他请求仍需等待。`;
    } else if (!pendingAcknowledgment) {
      tailVersion = headVersion + 1;
      pendingAcknowledgment = true;
      message = `Tail 已提交 v${tailVersion}。Head 收到确认前，下一笔仍不能进入。`;
    } else {
      headVersion = tailVersion;
      confirmed.push(`客户端 ${active} 收到 v${headVersion} 的确认`);
      active = null;
      pendingAcknowledgment = false;
      message = "Head 收到确认并释放锁，下一笔现在可以进入。";
    }
    render();
    if (confirmed.length === 2 && sawWaiting) finish(`两笔写入依次获确认。${confirmed.join("，")}。`);
    else if (confirmed.length === 2) report("两笔都已完成。重做时把第二笔在第一笔确认前送入，观察等待。", "warn");
    else report(message);
  }, true);
  controls.append(...writers, advance);

  function render() {
    display.replaceChildren(
      flow([
        ["等待队列", queue.join("、") || "空", queue.length ? "active" : "idle"],
        ["Head", active ? `${active} 持锁 · 已确认 v${headVersion}` : `锁空闲 · v${headVersion}`, active ? "active" : "idle"],
        ["Tail", `已提交 v${tailVersion}`, pendingAcknowledgment ? "good" : "idle"],
      ], "同一 chunk 的写入顺序"),
      log(confirmed),
    );
    writers.forEach((writer, index) => { writer.disabled = submitted.has(["A", "B"][index]); });
    advance.disabled = !active && queue.length === 0;
    advance.textContent = !active ? "Head 取下一笔" : pendingAcknowledgment ? "确认回到 Head" : "让 Tail 提交";
  }

  render();
  report("初始版本 v1。可以先把两笔请求都提交到 Head 的等待队列。");
}

function mountVersionReads({ controls, display, report, finish }) {
  let phase = "before";
  const examined = new Set();
  const choices = [["before", "Tail 尚未提交"], ["after", "Tail 已提交，Mid 等确认"], ["clean", "Mid 已收到确认"]];
  select(controls, "观察时刻", choices, phase, (value) => {
    phase = value;
    render(false);
    report("时刻已变更。从 Mid 再读一次，刷新三种结果。");
  });
  controls.append(button("对照读取 Mid", () => {
    render(true);
    if (phase !== "clean") examined.add(phase);
    if (examined.size === 2) finish("Tail 提交后，论文 CRAQ 查询到了 v2，3FS 默认读仍等待 Mid 的本地确认。");
    else if (phase === "clean") report("Mid 已提交，三种读都可返回 v2。还可比较两个待确认时刻。", "good");
    else report("Mid 仍有待提交 v2。切换到 Tail 提交的另一侧时刻，再对照一次。");
  }, true));

  function render(withRead) {
    const dirty = phase !== "clean";
    const tail = phase === "before" ? "v1" : "v2";
    const state = flow([["Mid", dirty ? "已提交 v1 · 待提交 v2" : "已提交 v2", dirty ? "warn" : "good"], ["Tail", `已提交 ${tail}`, "good"]], "两个目标中的 chunk 版本");
    display.replaceChildren(state);
    if (withRead) display.append(table(["读取方式", "模拟结果"], [
      ["论文 CRAQ · 强读", dirty ? `查 Tail 后，返回 ${tail}` : "直接返回 v2"],
      ["3FS · 默认读", dirty ? "kChunkNotCommit（可重试）" : "直接返回 v2"],
      ["3FS · 允许未提交读", dirty ? "返回待提交 v2" : "直接返回 v2"],
    ], "在 Mid 发起同一个读取的三种结果"));
  }

  render(false);
  report("先读一次提交前的 Mid，再切到 Tail 已提交而 Mid 还在等确认的时刻。");
}

function mountRecovery({ controls, display, report, finish }) {
  const stages = [
    ["offline", "目标离线", "否", "否"],
    ["waiting", "等待开始同步", "否", "否"],
    ["syncing", "从前驱同步数据", "否", "可接收同步写入"],
    ["serving", "恢复服务", "是", "可参与链写入"],
  ];
  const actions = ["让 B 重新上线", "开始同步", "完成同步并上报心跳"];
  let phase = 0;
  let probedSync = false;
  const advance = button(actions[0], () => {
    phase += 1;
    render(false);
    report(`B 现在处于 ${stages[phase][0]}。探测一次它当前的读写资格。`);
  }, true);
  controls.append(advance, button("探测 B 的读写资格", () => {
    render(true);
    if (phase === 2) {
      probedSync = true;
      report("B 可以接收同步写入，客户端还不能从它读取。", "warn");
    } else if (phase === 3 && probedSync) {
      finish("B 完成同步后恢复客户端读资格，并继续参与链写入。");
    } else if (phase === 3) {
      report("B 已恢复。重做时也探测一次 syncing 阶段，比较两种资格。", "good");
    } else {
      report("B 还未进入同步，当前既不服务读取，也不参与写入。", "warn");
    }
  }));

  function render(withProbe) {
    const [state, detail, readable, writable] = stages[phase];
    display.replaceChildren(flow(stages.map(([code, description], index) => [code, description, index === phase ? "active" : "idle"]), "目标 B 恢复过程"));
    if (withProbe) display.append(metrics([["目标 B", `${state} · ${detail}`], ["客户端可读", readable], ["写入资格", writable]]));
    advance.disabled = phase === stages.length - 1;
    advance.textContent = actions[phase] ?? "B 已恢复";
  }

  render(false);
  report("B 当前离线，其他健康目标继续服务。");
}

export const replicaModules = {
  placement: { goal: "把三个角色放在三个节点上，模拟 A 离线并留下两份副本。", mount: mountPlacement },
  "read-balance": { goal: "在 Mid 离线时分配 12 次读取，让每个存活目标都不超过 7 次。", mount: mountReadBalance },
  "head-lock": { goal: "让两笔写入发生排队等待，并观察两次确认。", mount: mountHeadLock },
  "read-versions": { goal: "在 Tail 提交前后各读一次 Mid，比对三个结果。", mount: mountVersionReads },
  "target-recovery": { goal: "在 syncing 和 serving 两个阶段各探测一次读写资格。", mount: mountRecovery },
};
