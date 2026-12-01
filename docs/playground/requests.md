---
title: 请求与文件布局
---

# 请求与文件布局

用五个模块跟踪从目录查找、异步 I/O 到文件布局和长度更新的过程。

<div class="play-progress" data-play-progress hidden></div>

## 逐段查找文件路径 { #path-walk }

路径里的每个名字都在上一级目录下解析。点击推进，观察父 inode、目录项和文件 inode 怎样串起来。步骤用于展示 Meta 内的查找过程。

<div class="play-sim" data-play-sim="path-walk"><noscript>开启 JavaScript 运行路径查找模型。</noscript></div>

[对照 Meta 和 Storage 的分工](../guide/architecture.md#request-trace)

## 原子移动目录 { #atomic-rename }

模拟把一个准备完毕的训练目录从 `staging` 移到 `ready`。事务暂存和提交时各读一次目录，核对哪条路径可见，以及文件夹 inode 有没有改变。

<div class="play-sim" data-play-sim="atomic-rename"><noscript>开启 JavaScript 运行目录事务模型。</noscript></div>

[上游设计笔记 · 文件系统接口][interfaces]

## USRBIO 环形队列 { #usrbio-ring }

应用先向共享环 `Ior` 放入请求。试着反复放入和取出，观察读写位置如何回到槽 1，以及每批的积压和完成数量。

<div class="play-sim" data-play-sim="usrbio-ring"><noscript>开启 JavaScript 运行 I/O 队列模型。</noscript></div>

[对照 FUSE 和 USRBIO 的分工](../guide/architecture.md#usrbio) · [上游 USRBIO API][usrbio]

## 条带分布与副本开销 { #stripe-cost }

把 12 个 256 KiB 的 chunk 分布到多条链。调整条带宽度和副本数，分别观察每条链处理多少逻辑块，以及所有副本合计承受多少数据量。

<div class="play-sim" data-play-sim="stripe-cost"><noscript>开启 JavaScript 计算条带和副本开销。</noscript></div>

[打开跨块读取实验](../labs/layout.md)

## 文件长度的可见性 { #inode-size }

模拟顺序追加且无其他并发修改的文件。追加数据块后，分别观察存储中的数据位置和另一客户端读取到的 inode 长度。

<div class="play-sim" data-play-sim="inode-size"><noscript>开启 JavaScript 运行文件长度模型。</noscript></div>

[对照文件长度更新时机](../guide/layout.md#length-visibility) · [继续副本与一致性](replicas.md)

[interfaces]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md#file-system-interfaces
[usrbio]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/lib/api/UsrbIo.md
