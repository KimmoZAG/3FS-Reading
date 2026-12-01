---
title: 副本与一致性
---

# 副本与一致性

从安排副本位置开始，再让两个客户端争用同一个 chunk，最后观察副本的读版本和恢复过程。

<div class="play-progress" data-play-progress hidden></div>

## 把副本分散到不同节点 { #placement }

同一台存储节点可以有多个 target。为一条三副本链选择位置，再模拟 A 节点离线，数一数还剩几份副本。

<div class="play-sim" data-play-sim="placement"><noscript>开启 JavaScript 运行副本放置模型。</noscript></div>

[上游设计笔记 · 数据放置][placement]

## 把热点读分给可读副本 { #read-balance }

12 次读取集中在同一条链上。比较固定去链尾与在可读副本间轮转两种教学策略。用每个目标每批可处理 7 次读取的设定观察负载。

<div class="play-sim" data-play-sim="read-balance"><noscript>开启 JavaScript 运行读取分流模型。</noscript></div>

[对照 3FS 的数据复制设计][replication]

## 两个客户端写同一个 chunk { #head-lock }

从 A、B 发起写入，观察 Head 持锁时第二笔如何等待，再追踪 Tail 提交和 Head 收到确认的顺序。

<div class="play-sim" data-play-sim="head-lock"><noscript>开启 JavaScript 运行并发写模型。</noscript></div>

[展开三副本的逐跳流程](../labs/craq.md)

## CRAQ 与 3FS 读版本对照 { #read-versions }

固定读 Mid，切换 Tail 提交前和提交后的观察时刻。比较论文 CRAQ、3FS 默认读和显式放宽读的结果。

<div class="play-sim" data-play-sim="read-versions"><noscript>开启 JavaScript 比较读取结果。</noscript></div>

[对照 3FS 的未提交读](../guide/craq.md#pending-read) · [CRAQ 原论文][paper]

## 让恢复中的目标重新可读 { #target-recovery }

B 离线后回到链尾。推进等待、同步和重新服务阶段，逐次探测它的读写资格。实验用单个目标、一份副本演示状态变化。

<div class="play-sim" data-play-sim="target-recovery"><noscript>开启 JavaScript 运行目标恢复模型。</noscript></div>

[上游设计笔记 · 数据恢复][recovery] · [继续路由与性能诊断](diagnosis.md)

[placement]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md#data-placement
[replication]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md#data-replication
[paper]: https://www.usenix.org/legacy/event/usenix09/tech/full_papers/terrace/terrace.pdf
[recovery]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md#data-recovery
