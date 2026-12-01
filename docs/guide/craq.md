# 读写与 CRAQ { #craq }

同一个 chunk 写到链上的所有可写目标。读请求可以在可读副本之间分摊，遇到正在更新的副本时要检查本地版本。

## 一次写入如何沿链传播 { #chain-write }

1. **从链头开始。** 客户端把写请求发给 Head。链头串行化同一个 chunk 的写入，各目标检查请求携带的链版本。
2. **逐跳传播。** Head 与中间目标暂存新版本，将工作交给后继。Tail 收到写入后先提交新版本。
3. **确认回传。** Tail 的确认沿链向前传播。中间目标与 Head 各自提交对应版本，最终由 Head 确认写入。

## 3FS 怎样处理未提交读 { #pending-read }

稳定状态下，任一可读目标都能返回本地已提交数据。原始 CRAQ 论文中，副本有未提交更新时，强一致读向链尾查询已提交版本。3FS 在本地 `commitVer` 和 `updateVer` 不同时默认返回 `kChunkNotCommit`，存储客户端将其归类为快速重试错误。显式允许未提交读时，可以取得待提交版本。

!!! tip "观察 Tail 和 Mid"

    把实验推进到 Tail 刚提交的状态。分别读 Tail 和 Mid，比较返回结果。再前进一步，观察 Mid 的状态变化。[打开 CRAQ 复制实验](../labs/craq.md)

## 中间目标离线时 { #chain-failure }

链版本 1 上的顺序为 A、B、C。Mgmtd 确认 B 离线后可调整链顺序、递增版本，由 A 和 C 继续服务。Storage 装载新链时，携带旧链版本的写会被拒绝。客户端刷新路由再重试，数据仍归属于原来的链 ID。

**链版本**对应链的配置。`commitVer` 和 `updateVer` 对应**某个 chunk**的更新进度。B 回来后可先进入 `syncing`，参与同步写入，再恢复客户端读资格。[打开故障切换实验](../labs/failover.md) · [链状态及读写资格][failure]

[3FS 复制设计][replication] · [CRAQ 原论文][paper] · [3FS 本地读版本检查][versions]

??? question "自测 · Tail 已提交 v2，Mid v2 仍待提交，默认读 Mid 会怎样？"

    Mid 的两个版本号不同，返回 `kChunkNotCommit`。确认回传以后，Mid 可从本地返回 v2。

<div class="course-checkpoint">
  <button type="button" class="md-button" data-mark="craq" aria-pressed="false" hidden>标记本章已完成</button>
  <span data-progress-summary role="status" hidden></span>
</div>

[replication]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md#data-replication
[failure]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md#failure-detection
[paper]: https://www.usenix.org/legacy/event/usenix09/tech/full_papers/terrace/terrace.pdf
[versions]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/storage/store/ChunkReplica.cc#L36-L70
