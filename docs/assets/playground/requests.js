import { bars, button, flow, metrics, select, table } from "./ui.js";

function mountPathWalk({ controls, display, report, finish }) {
  const files = {
    sample: { name: "part-00.parquet", inode: "inode 901" },
    missing: { name: "missing.parquet", inode: "ENOENT" },
  };
  let file = "sample";
  let step = 0;
  const outcomes = new Set();
  select(controls, "要查的路径", Object.entries(files).map(([key, value]) => [key, `/datasets/train/${value.name}`]), file, (value) => {
    file = value;
    step = 0;
    render();
    report("从根目录 inode 1 开始。已观察的结果会留在本轮记录里。");
  });
  const advance = button("解析下一段", () => {
    step += 1;
    render();
    if (step < 3) {
      report(`已经解析 ${step} 段名字，继续用刚得到的目录 inode 查下一段。`);
      return;
    }
    outcomes.add(file);
    const answer = file === "sample" ? "查到文件 inode 901，可以取得文件布局。" : "目录下没有这个名字，查找返回 ENOENT。";
    if (outcomes.size === 2) finish(`${answer} 两种结果都已观察。`);
    else report(`${answer} 切换路径，再走一次。`, file === "sample" ? "good" : "warn");
  }, true);
  controls.append(advance);

  function render() {
    const path = files[file];
    const components = [
      ["/", "根目录 inode 1", "good"],
      ["datasets", step >= 1 ? "目录 inode 31" : "等待解析", step >= 1 ? "good" : "idle"],
      ["train", step >= 2 ? "目录 inode 42" : "等待解析", step >= 2 ? "good" : "idle"],
      [path.name, step >= 3 ? path.inode : "等待解析", step >= 3 ? (file === "sample" ? "good" : "warn") : "idle"],
    ];
    display.replaceChildren(flow(components, "从根目录逐段解析"));
    advance.disabled = step === 3;
  }

  render();
  report("从根目录 inode 1 开始。点击解析下一段。");
}

function mountRename({ controls, display, report, finish }) {
  let phase = 0;
  let readBeforeCommit = false;
  const stage = button("暂存 rename", () => {
    phase = 1;
    render();
    report("事务内已准备好移除旧目录项、添加新目录项。先用另一个客户端查询。");
  }, true);
  const commit = button("提交事务", () => {
    phase = 2;
    render();
    report("事务已提交。现在查询一次，检查可见路径和目录 inode。");
  });
  const lookup = button("另一客户端查目录", () => {
    if (phase === 1) {
      readBeforeCommit = true;
      report("提交前只能查到 /staging/run42，inode 是 420。现在提交事务。");
    } else if (phase === 2 && readBeforeCommit) {
      finish("/ready/run42 已可见，旧路径消失，目录仍是 inode 420。");
    } else if (phase === 2) {
      report("新路径可见。重做此实验，在暂存后、提交前也查询一次。", "warn");
    } else {
      report("旧路径可见。先暂存 rename，再让客户端查询。");
    }
  });
  controls.append(stage, lookup, commit);

  function render() {
    display.replaceChildren(metrics([["事务状态", ["未开始", "暂存中", "已提交"][phase]]]), table(
      ["客户端可查的路径", "目录项"],
      [["/staging/run42", phase === 2 ? "不存在" : "inode 420"], ["/ready/run42", phase === 2 ? "inode 420" : "不存在"]],
      "提交前后可见的目录项",
    ));
    stage.disabled = phase !== 0;
    commit.disabled = phase !== 1;
  }

  render();
  report("准备把整个目录移到 /ready/run42，目标路径在此模型中为空。");
}

function mountRing({ controls, display, report, finish }) {
  const slots = Array(8).fill(null);
  let batchLimit = 2;
  let readIndex = 0;
  let writeIndex = 0;
  let pending = 0;
  let nextId = 1;
  let completed = 0;
  let rounds = 0;
  let last = [];
  select(controls, "每批最多取几笔", [1, 2, 4, 8].map((n) => [n, `${n} 笔`]), batchLimit, (value) => {
    batchLimit = Number(value);
    report(`下一轮处理最多 ${batchLimit} 笔。请求仍在 Ior 中等待。`);
  });
  const enqueue = button("放入一笔 I/O", () => {
    slots[writeIndex] = `I/O ${nextId++}`;
    writeIndex = (writeIndex + 1) % slots.length;
    pending += 1;
    render();
    report(`Ior 中有 ${pending} 笔请求。写入位置到达环尾后会回到开头。`);
  }, true);
  const submit = button("取出并完成一批", () => {
    const count = Math.min(pending, batchLimit);
    last = [];
    for (let index = 0; index < count; index += 1) {
      last.push(slots[readIndex]);
      slots[readIndex] = null;
      readIndex = (readIndex + 1) % slots.length;
    }
    pending -= count;
    completed += count;
    rounds += 1;
    render();
    if (last.length >= 4) finish(`一批完成 ${last.length} 笔请求。Iov 提供数据缓冲区，Ior 负责队列。`);
    else report(`这一轮完成 ${last.length} 笔。可以多放入几笔，再提高批量。`);
  });
  controls.append(enqueue, submit);

  function render() {
    display.replaceChildren(
      metrics([["队列积压", `${pending} / ${slots.length}`], ["完成的 I/O", completed], ["处理批次", rounds]]),
      flow(slots.map((request, index) => [`槽 ${index + 1}`, request ?? "空闲", request ? "active" : "idle"]), "Ior 环形队列"),
      metrics([
        ["下一读槽", readIndex + 1], ["下一写槽", writeIndex + 1], ["上一批完成", last.join("、") || "尚未执行"],
      ]),
    );
    enqueue.disabled = pending === slots.length;
    submit.disabled = pending === 0;
  }

  render();
  report("先放入几笔 I/O，再让客户端处理一批。");
}

function mountStripeCost({ controls, display, report, finish }) {
  const names = ["A", "B", "C", "D"];
  const chunks = Array.from({ length: 12 }, (_, index) => index);
  let stripes = 1;
  let replicas = 3;
  select(controls, "条带宽度", [1, 2, 3, 4].map((n) => [n, `${n} 条链`]), stripes, (value) => {
    stripes = Number(value);
    render();
  });
  select(controls, "每块副本数", [1, 2, 3].map((n) => [n, `${n} 份`]), replicas, (value) => {
    replicas = Number(value);
    render();
  });

  function render() {
    const placement = names.slice(0, stripes).map((name, index) =>
      [name, chunks.filter((chunk) => chunk % stripes === index)]);
    const logical = chunks.length * 256 / 1024;
    display.replaceChildren(
      metrics([["逻辑数据", `${logical} MiB`], ["副本数据总量", `${logical * replicas} MiB`], ["目标链", stripes]]),
      bars(placement.map(([name, placed]) => [`链 ${name}`, placed.length, `${placed.length} 块`, "active"]), chunks.length, "各链的逻辑块数量"),
      table(["链", "分配到的 chunk"], placement.map(([name, placed]) => [name, placed.join("、")]), "块号到链的循环映射"),
    );
    if (stripes === 3 && replicas === 2) finish("三条链各处理 4 个逻辑块。两份副本合计承载 6 MiB 数据。");
    else report("条带宽度改变块的分布，副本数决定同一份数据需要复制几份。计算按完整块的数据量估算。");
  }

  render();
}

function mountInodeSize({ controls, display, report, finish }) {
  const originalSize = 512;
  let dataEnd = originalSize;
  let metadataSize = originalSize;
  let lastObserved;
  let sawStale = false;
  const append = button("提交 256 KiB 追加", () => {
    dataEnd += 256;
    render();
    report("新 chunk 已提交，inode 长度仍等待客户端上报或同步校准。先从另一客户端查长度。");
  }, true);
  const query = button("另一客户端执行 stat", () => {
    lastObserved = metadataSize;
    render();
    if (dataEnd !== metadataSize) {
      sawStale = true;
      report("stat 看到 512 KiB，追加的块已经提交。接下来同步 inode 长度。", "warn");
    } else if (sawStale && metadataSize > originalSize) {
      finish("同步后，另一客户端查询得到 768 KiB。数据提交与元数据更新走了两条路径。");
    } else {
      report(`当前 stat 返回 ${metadataSize} KiB。${metadataSize > originalSize ? "重做可观察同步前的旧长度。" : "先提交一次追加。"}`);
    }
  });
  const sync = button("模拟 fsync 校准长度", () => {
    metadataSize = dataEnd;
    render();
    report("Meta 按已提交的尾块校准了 inode 长度。再查一次。");
  });
  controls.append(append, query, sync);

  function render() {
    display.replaceChildren(metrics([
      ["已提交数据末端", `${dataEnd} KiB`], ["inode 记录长度", `${metadataSize} KiB`],
      ["最近一次 stat", lastObserved === undefined ? "尚未查询" : `${lastObserved} KiB`],
    ]));
    append.disabled = dataEnd !== originalSize;
    sync.disabled = metadataSize === dataEnd;
  }

  render();
  report("初始文件长度为 512 KiB。");
}

export const requestModules = {
  "path-walk": { goal: "分别找到现有文件和缺失文件，记录两种查找结果。", mount: mountPathWalk },
  "atomic-rename": { goal: "在暂存后、提交前查一次目录，提交后再查一次。", mount: mountRename },
  "usrbio-ring": { goal: "先填入请求，再让同一批至少完成 4 笔 I/O。", mount: mountRing },
  "stripe-cost": { goal: "让 12 个块平均落在 3 条链上，每块保存 2 份副本。", mount: mountStripeCost },
  "inode-size": { goal: "追加后先看到旧长度，再同步并确认新长度。", mount: mountInodeSize },
};
