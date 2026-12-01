import { bars, button, element, flow, log, metrics, select, slider } from "./ui.js";

function mountRouteDelay({ controls, display, report, finish }) {
  let cVersion = 1;
  let rejected = false;
  const forward = button("A 向 C 转发 v2", () => {
    if (cVersion === 1) {
      rejected = true;
      report("C 仍按 v1 校验，返回 kChainVersionMismatch。让 C 刷新路由后再转发。", "warn");
    } else if (rejected) {
      finish("C 已装载 v2，同一个转发请求现在通过了版本检查。");
    } else {
      report("C 已接受 v2 请求。重做时先在 C 刷新前尝试转发。", "good");
    }
  }, true);
  const refresh = button("C 刷新路由", () => {
    cVersion = 2;
    render();
    report("C 取得了链 v2。现在让 A 再转发一次。");
  });
  controls.append(forward, refresh);

  function render() {
    display.replaceChildren(flow([
      ["Mgmtd", "已发布链 v2", "good"],
      ["A", "已装载 v2 · 作为链头", "active"],
      ["C", `当前链版本 v${cVersion}`, cVersion === 1 ? "warn" : "good"],
    ], "同一链在不同节点上的路由视图"));
    refresh.disabled = cVersion === 2;
  }

  render();
  report("B 刚被移出有效链。A 和 C 取得新路由的时间不同。");
}

function mountRateMath({ controls, display, report, finish }) {
  const format = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
  const blocks = [4, 16, 64, 256, 1024];
  const rates = [1024, 8192, 16384, 65536, 262144];
  const measured = new Set();
  let size = 4;
  let rate = 8192;
  select(controls, "每次请求大小", blocks.map((block) => [block, `${format.format(block)} KiB`]), size, (value) => {
    size = Number(value);
    showConfiguration();
  });
  select(controls, "每秒操作数", rates.map((iops) => [iops, `${format.format(iops)} IOPS`]), rate, (value) => {
    rate = Number(value);
    showConfiguration();
  });
  controls.append(button("核对这组配置", () => {
    const mib = size * rate / 1024;
    if (mib === 1024 && (size === 4 || size === 1024)) measured.add(size);
    if (measured.size === 2) finish("4 KiB 需要 262,144 IOPS，1 MiB 只需 1,024 IOPS，两者都是 1 GiB/s。");
    else if (measured.has(size) && mib === 1024) report(`已记录 ${size} KiB。现在用另一种块大小凑到 1 GiB/s。`, "good");
    else report(`这组得到 ${format.format(mib)} MiB/s。要记录目标配置，请用 4 KiB 或 1 MiB 达到 1,024 MiB/s。`, "warn");
    render();
  }, true));

  function render() {
    display.replaceChildren(metrics([
      ["计算吞吐", `${format.format(size * rate / 1024)} MiB/s`],
      ["目标吞吐", "1,024 MiB/s"], ["已核对的块大小", `${measured.size} / 2`],
    ]));
  }

  function showConfiguration() {
    render();
    report(`${format.format(rate)} × ${format.format(size)} KiB/s，再除以 1,024 换算成 MiB/s。`);
  }

  showConfiguration();
}

function mountBandwidth({ controls, display, report, finish }) {
  const samples = new Set();
  const capacityPerDisk = 2;
  const clientCap = 12;
  let disks = 4;
  let network = 6;
  slider(controls, "SSD 数量", 1, 8, disks, (value) => {
    disks = value;
    showConfiguration();
  });
  slider(controls, "网络带宽（GiB/s）", 2, 16, network, (value) => {
    network = value;
    showConfiguration();
  });
  controls.append(button("记录当前瓶颈", () => {
    const [limit, names] = bottlenecks();
    if (names.length === 1 && names[0] !== "客户端") samples.add(names[0]);
    render();
    if (samples.size === 2) finish("找到了两个不同的瓶颈。同一组磁盘换更快的网络后，限制可能转移到存储端。");
    else report(`当前上限 ${limit} GiB/s，由 ${names.join("、")} 限制。已记录 ${samples.size} / 2 种目标瓶颈。`);
  }, true));

  function limits() {
    return [["SSD 合计", disks * capacityPerDisk], ["网络", network], ["客户端", clientCap]];
  }

  function bottlenecks() {
    const stages = limits();
    const limit = Math.min(...stages.map(([, value]) => value));
    return [limit, stages.filter(([, value]) => value === limit).map(([name]) => name)];
  }

  function render() {
    const [limit, names] = bottlenecks();
    display.replaceChildren(
      bars(limits().map(([name, value]) => [name, value, `${value} GiB/s`, names.includes(name) ? "warn" : "active"]), 16, "各环节带宽上限"),
      metrics([["模型吞吐上限", `${limit} GiB/s`], ["限制环节", names.join("、")], ["已记录", `${samples.size} / 2`]]),
    );
  }

  function showConfiguration() {
    render();
    report("每块 SSD 设为 2 GiB/s，客户端上限设为 12 GiB/s。该模型取三个环节带宽上限的最小值。");
  }

  showConfiguration();
}

function mountTailLatency({ controls, display, report, finish }) {
  const count = 100;
  const normal = 2;
  const slow = 100;
  let outliers = 1;
  const checks = new Set();
  slider(controls, "100 ms 慢请求数", 0, 8, outliers, (value) => {
    outliers = value;
    render();
    report("样本已更改。P99 读取排序后第 99 笔。");
  });
  controls.append(button("记录这组延迟", () => {
    if (outliers === 1 || outliers === 2) checks.add(outliers);
    render();
    if (checks.size === 2) finish("1 笔慢请求只占第 100 位。增加到 2 笔时，第 99 位也变为 100 ms，P99 跳变。");
    else report(`已记录 ${checks.size} / 2 个目标样本。对照注入 1 笔和 2 笔慢请求。`);
  }, true));

  function render() {
    const samples = Array.from({ length: count }, (_, index) => index < count - outliers ? normal : slow);
    const mean = samples.reduce((sum, sample) => sum + sample, 0) / count;
    const p99 = samples[Math.ceil(count * 0.99) - 1];
    const grid = element("div", { class: "play-heatmap", role: "img", "aria-label": `100 笔请求按延迟排序，${outliers} 笔为 100 ms，其余为 2 ms` },
      ...samples.map((sample, index) => element("span", {
        "data-tone": sample === slow ? "warn" : "good",
        "data-percentile": index === 98 ? "p99" : "",
        "aria-hidden": "true",
      })));
    display.replaceChildren(grid, element("p", { class: "play-chart-note" }, "每格一笔请求，暖色表示 100 ms，描边标出第 99 笔。"),
      metrics([["平均值", `${mean.toFixed(2)} ms`], ["P99", `${p99} ms`], ["慢请求", `${outliers} / ${count}`]]));
  }

  render();
  report("正常样本为 2 ms。先记录只有 1 笔慢请求时的结果。");
}

function mountIncident({ controls, display, report, finish }) {
  const steps = [
    {
      prompt: "找出链 C 的错误类别。",
      actions: [
        ["检查链 C 的读请求结果", "链 C 返回 kChainVersionMismatch。", true],
        ["重新查找文件路径", "路径与 inode 已经确认，仍需要检查失败分段的结果。"],
        ["增加并发重发整段读取", "重发产生了同样的错误。先定位失败分段的返回码。"],
      ],
    },
    {
      prompt: "确认失败与哪一类版本有关。",
      actions: [
        ["等待 chunk 提交", "等待后返回码依旧。查看失败请求携带的链版本。"],
        ["对照请求和节点的链版本", "客户端发送链 v1，Storage 已装载链 v2。", true],
        ["核对文件总长度", "inode 长度足够覆盖读区间，错误来自 Storage 的路由检查。"],
      ],
    },
    {
      prompt: "保留已读字节，恢复失败的分段。",
      actions: [
        ["按缓存 v1 重发", "Storage 再次拒绝旧版本。下一步应更新客户端路由。"],
        ["重新读取链 B", "链 B 之前已经返回 12 KiB，仍缺链 C 的 28 KiB。"],
        ["刷新路由并重试链 C", "链 C 用 v2 返回 28 KiB。应用拿齐 40 KiB。", true],
      ],
    },
  ];
  const history = ["open 成功。", "链 B 返回 12 KiB。"];
  let phase = 0;

  function renderDisplay() {
    const restored = phase === steps.length;
    display.replaceChildren(
      metrics([["本次读取", "40 KiB"], ["链 B", "已读 12 KiB"], ["链 C", restored ? "已读 28 KiB" : "待恢复 28 KiB"]]),
      log(history.slice(-5)),
    );
  }

  function renderControls() {
    controls.replaceChildren(...(steps[phase]?.actions ?? []).map(([label, evidence, correct]) => button(label, () => {
      history.push(evidence);
      if (correct) {
        phase += 1;
        renderControls();
        controls.querySelector("button")?.focus();
      }
      renderDisplay();
      if (phase === steps.length) finish(evidence);
      else report(`${evidence} ${steps[phase].prompt}`, correct ? "good" : "warn");
    })));
  }

  renderControls();
  renderDisplay();
  report(steps[phase].prompt);
}

export const diagnosticModules = {
  "route-delay": { goal: "先观察 C 拒绝新版本，再刷新 C 的路由并成功转发。", mount: mountRouteDelay },
  "rate-math": { goal: "分别用 4 KiB 和 1 MiB 请求凑到 1 GiB/s，并核对两组。", mount: mountRateMath },
  "bandwidth-cap": { goal: "分别让网络和 SSD 成为唯一瓶颈，并记录两次。", mount: mountBandwidth },
  "tail-latency": { goal: "分别记录只有 1 笔和 2 笔慢请求时的平均延迟与 P99。", mount: mountTailLatency },
  incident: { goal: "按证据找到链 C 的失败原因，取回最后 28 KiB。", mount: mountIncident },
};
