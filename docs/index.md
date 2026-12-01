---
title: 学习首页
hide:
  - toc
---

<div class="reading-hero" data-course-home markdown="1">

<p class="reading-kicker">DeepSeek · Fire-Flyer File System</p>

# 沿着一次读写，读懂 3FS { #home }

从文件名和字节偏移追到 SSD 副本，动手拆分请求、推进提交，再去源码核对每一步。

[开始学习](guide/intro.md){ #start-learning .md-button .md-button--primary }
[进入互动实验台](playground/index.md){ .md-button }

<p class="reading-progress" data-progress-summary role="status" hidden></p>

</div>

## 一次读取怎样跨过两个块？ { #worked-case }

从 **500 KiB** 处读取 **40 KiB**。每块 256 KiB，文件按 A、B、C 三条链轮转。

```c
pread(fd, buf, 40 * 1024, 500 * 1024);
```

| 文件区间（KiB） | Chunk | 块内偏移 | 读取长度 | 目标链 |
| --- | --- | --- | --- | --- |
| `[500, 512)` | 1 | 244 KiB | **12 KiB** | B |
| `[512, 540)` | 2 | 0 KiB | **28 KiB** | C |

[在实验里复算](labs/layout.md) · [切换查看请求路径](guide/architecture.md#request-trace)

## 六章学习路线 { #learning-path }

| 章节 | 读完能回答的问题 |
| --- | --- |
| [01 · 认识 3FS](guide/intro.md) | AI 训练和推理为什么需要这种共享存储？ |
| [02 · 系统架构](guide/architecture.md) | 查路径、取路由、读数据分别找谁？ |
| [03 · 文件与数据布局](guide/layout.md) | 如何从文件偏移算出 chunk 与副本链？ |
| [04 · 读写与 CRAQ](guide/craq.md) | 链尾已提交，中间副本什么时候能读到新版本？ |
| [05 · 从源码读起](guide/source.md) | 一次查找、读或写分别从哪里进入代码？ |
| [06 · 动手复盘](guide/review.md) | 怎么拆一次跨块请求，并为真实负载设计测试？ |

读完一章可以标记进度。复习时可以查看[十二个核心知识点](concepts.md)，或做[六题章节测验](quiz.md)。

想先动手，可以从 [15 个互动模块](playground/index.md) 开始，或直接打开[跨块读取、CRAQ 与故障切换实验](labs/index.md)。

## 参考资料 { #references-title }

- [3FS 设计笔记][design]
- [USRBIO API 参考][usrbio]
- [CRAQ 原论文][craq-paper]
- [本手册使用的上游源码快照 `2dcbff5`][upstream]

[design]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md
[usrbio]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/lib/api/UsrbIo.md
[craq-paper]: https://www.usenix.org/legacy/event/usenix09/tech/full_papers/terrace/terrace.pdf
[upstream]: https://github.com/deepseek-ai/3FS/tree/2dcbff518ea53be75c9702d2736134c021f9643d
