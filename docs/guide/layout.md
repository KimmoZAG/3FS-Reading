# 文件与数据布局 { #layout }

有了文件标识和读取偏移，客户端就能计算目标 chunk 与副本链。先做一遍手算，再去核对源码。

## 从文件名到 inode 和布局 { #metadata-model }

目录项通过父目录 inode 与名字找到子对象。inode 保存权限、时间戳等属性。文件 inode 还保存长度和布局，包括 chunk 大小、条带宽度和选中的链信息。

以普通文件数据为例，文件偏移整除块大小得到块号，取余得到块内偏移。chunk ID 包含 inode ID 与块号。文件布局的链列表决定每个条带槽对应哪条链。

```text
chunkIndex = floor(offset / chunkSize)
chunkOffset = offset % chunkSize
stripeSlot = chunkIndex % stripeSize
chain = layoutChains[stripeSlot]
```

## 手算一次跨块读取 { #layout-example }

chunk 大小取 256 KiB，链列表取 `[A, B, C]`。从 500 KiB 处读 40 KiB，第一段落在 chunk 1，块内偏移 244 KiB，块尾只剩 **12 KiB**，发往链 B。读到文件偏移 512 KiB 时跨入 chunk 2，再从块首读取剩余的 **28 KiB**，发往链 C。

!!! note "条带和副本解决不同的问题"

    不同 chunk 分散到多条链，以并行使用存储资源。同一个 chunk 的多份副本位于同一链的不同 target 上，单个目标故障时仍可保留数据。

[复算并尝试改变条带宽度](../labs/layout.md) · [偏移到 chunk 与链的源码][schema] · [条带槽计算][slot]

## 写完 chunk 后，文件长度何时更新？ { #length-visibility }

数据块的提交状态由 Storage 的副本协议推进。文件长度则存在 inode 里。按上游设计，打开写入期间客户端会周期性上报写入的最大位置，因此看到的 inode 长度可能暂时滞后。处理关闭或 `fsync()` 时，Meta 可依据最后一个 chunk 的位置和长度校准。

读源码时分别追两条线，先找单个 chunk 何时推进 `commitVer`，再看文件长度的属性更新。[官方文件长度说明][attributes]

??? question "自测 · 从 250 KiB 处读 16 KiB，怎样拆请求？"

    切在 256 KiB。先读取 chunk 0 末尾的 6 KiB（链 A），再读取 chunk 1 开头的 10 KiB（链 B）。

<div class="course-checkpoint">
  <button type="button" class="md-button" data-mark="layout" aria-pressed="false" hidden>标记本章已完成</button>
  <span data-progress-summary role="status" hidden></span>
</div>

[schema]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/fbs/meta/Schema.cc#L62-L86
[slot]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/fbs/meta/Schema.cc#L192-L197
[attributes]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md#dynamic-file-attributes
