# CRAQ 链式复制 { #craq-experiment }

推进三副本链上的单 chunk 写入。每一步都可以点任意副本发起读请求，比较已提交与待提交状态。

<noscript><p>开启 JavaScript 可运行实验。静态流程见读写与 CRAQ 一章。</p></noscript>

<div class="reading-widget" data-replication-widget hidden>
  <div class="replica-chain" role="group" aria-label="选择要读取的副本">
    <button class="replica" data-replica="0" type="button">
      <span class="replica-role">HEAD</span><strong>链头</strong>
      <span class="replica-version">已提交 v1</span><span class="replica-state">可读</span>
    </button>
    <span class="chain-edge" aria-hidden="true"></span>
    <button class="replica" data-replica="1" type="button">
      <span class="replica-role">MID</span><strong>中间目标</strong>
      <span class="replica-version">已提交 v1</span><span class="replica-state">可读</span>
    </button>
    <span class="chain-edge" aria-hidden="true"></span>
    <button class="replica" data-replica="2" type="button">
      <span class="replica-role">TAIL</span><strong>链尾</strong>
      <span class="replica-version">已提交 v1</span><span class="replica-state">可读</span>
    </button>
  </div>
  <div class="experiment-stage">
    <span id="replication-step">就绪</span>
    <p id="replication-status" aria-live="polite"></p>
  </div>
  <div class="widget-actions">
    <button class="widget-button primary" id="advance-replication" type="button">开始写入 v2</button>
    <button class="widget-button" id="previous-replication" type="button" disabled>上一步</button>
    <button class="widget-button" id="reset-replication" type="button">重置</button>
    <label class="check-control"><input type="checkbox" id="relaxed-read">允许读取未提交版本</label>
  </div>
  <p class="read-result" id="read-result" role="status"></p>
</div>

## 观察结果

1. 推进到 Tail 刚提交 v2，点 Tail 读取。再点 Mid，查看 `kChunkNotCommit`。
2. 启用「允许读取未提交版本」，再点 Mid，看看这次返回哪个版本。
3. 关闭放宽选项。推进一次确认回传，再读 Mid。用「上一步」对照回传前后的差别。

此处演示正常链的复制与确认。[对照第 04 章](../guide/craq.md#pending-read) · [继续模拟故障切换](failover.md)
