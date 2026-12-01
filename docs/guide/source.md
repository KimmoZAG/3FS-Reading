# 从源码读起 { #source }

用同一文件分别追路径查找、跨块读取和写入确认。源码链接固定到[上游提交 `2dcbff5`][snapshot]，读入口的 `off` 和 `size` 对应首页的拆块例题。

## 路径查找 · FUSE 到 Meta { #source-meta }

从 [`hf3fs_lookup`][lookup] 找到 `metaClient->stat`，再看 [`StatOp`][stat] 怎样读取 inode 和目录项。核对在什么条件下客户端能复用本地属性，以及向 Meta 发请求时传入了哪些标识。

## 读取 · 拆块到版本校验 { #source-read }

| 代码入口 | 阅读时要找什么 |
| --- | --- |
| [`hf3fs_read`][fuse-read] | 从文件句柄取 inode，准备缓冲区，再调用 `PioV::addRead` 和 `executeRead`。 |
| [`PioV`][piov] | 以 chunk 边界分段，结合布局与路由为每段算出链，最后调用 `batchRead`。 |
| [`StorageClientImpl::batchRead`][client-read] | 跟进路由、批次执行和重试。搜索 `isFastRetryError`，检查哪些错误会触发快速重试。 |
| [`StorageOperator::batchRead`][storage-read] | 跟到 Storage 的读入口，再看 [`ChunkReplica::aioPrepareRead`][chunk] 怎样比较 `commitVer` 与 `updateVer`。 |

## 写入 · 刷出缓冲到确认 { #source-write }

1. 从 `hf3fs_write` 追到 [`flushBuf`][flush]。找到 `PioV::addWrite`，核对读写共用的分块逻辑。
2. 在 [`StorageOperator::write`][write] 查看如何检查请求的链版本和本地 target。
3. 跟进[转发与提交][commit]，观察 `commitVer` 如何随确认返回。用[复制实验](../labs/craq.md)对应每个阶段，再读[上游 DataStorage 的 P 模型][spec]。

??? question "自测 · 拆分读区间和检查待提交副本分别在哪一端？"

    `PioV` 在客户端按 chunk 边界拆读区间。`ChunkReplica` 在 Storage 侧检查本地副本版本。

<div class="course-checkpoint">
  <button type="button" class="md-button" data-mark="source" aria-pressed="false" hidden>标记本章已完成</button>
  <span data-progress-summary role="status" hidden></span>
</div>

[snapshot]: https://github.com/deepseek-ai/3FS/tree/2dcbff518ea53be75c9702d2736134c021f9643d
[lookup]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/fuse/FuseOps.cc#L644-L725
[stat]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/meta/store/ops/Stat.cc#L30-L144
[fuse-read]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/fuse/FuseOps.cc#L1473-L1548
[piov]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/fuse/PioV.cc#L103-L140
[client-read]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/client/storage/StorageClientImpl.cc#L1563
[storage-read]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/storage/service/StorageOperator.cc#L82
[chunk]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/storage/store/ChunkReplica.cc#L38-L67
[flush]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/fuse/FuseOps.cc#L424-L469
[write]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/storage/service/StorageOperator.cc#L233-L271
[commit]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/storage/service/StorageOperator.cc#L431-L491
[spec]: https://github.com/deepseek-ai/3FS/tree/2dcbff518ea53be75c9702d2736134c021f9643d/specs/DataStorage
