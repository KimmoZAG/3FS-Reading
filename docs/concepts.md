---
title: 知识索引
hide:
  - toc
---

# 12 个 3FS 核心知识点 { #concepts }

按术语定位到对应章节或实验。需要查找源码符号时，也可使用站点的全文搜索。

<div data-glossary markdown="1">

<div class="concept-search" role="search" aria-label="知识点筛选" hidden>
  <label for="concept-query">筛选知识点</label>
  <input type="search" id="concept-query" placeholder="例如 inode、RDMA、链版本">
  <span id="concept-count" role="status"></span>
</div>

<p id="concept-empty" hidden>没有匹配的知识点。试试更短的关键词。</p>

<div class="concept-grid" markdown="1">

<section data-concept markdown="1">

## 共享命名空间

训练节点用同一套目录和路径访问远端文件。计算资源与存储资源可以分别扩容。

[认识共享存储](guide/intro.md#workloads)

</section>

<section data-concept markdown="1">

## 元数据与数据请求

Meta 处理路径、权限和文件布局。客户端拿到布局和路由后，可直接向 Storage 请求数据块。

[跟踪一次读请求](guide/architecture.md#request-trace)

</section>

<section data-concept markdown="1">

## 目录项与 inode { #inode }

目录项用父目录和名字找到对象。inode 保存对象属性和布局。两类记录持久化在 FoundationDB。

[看元数据结构](guide/layout.md#metadata-model)

</section>

<section data-concept markdown="1">

## FUSE 与 USRBIO { #fuse-usrbio }

FUSE 提供文件接口。USRBIO 通过共享内存 `Iov` 和 `Ior` 批量提交异步 I/O。

[查看接口分工](guide/architecture.md#usrbio)

</section>

<section data-concept markdown="1">

## RDMA 与 SSD { #rdma-ssd }

RDMA 让网卡在注册的内存区域间搬运数据。SSD、网络与小请求处理都可能决定可用带宽。

[了解怎么测](guide/review.md#perf-plan)

</section>

<section data-concept markdown="1">

## Chunk 与块内偏移 { #chunk-offset }

文件偏移整除块大小得到块号，取余得到块内位置。跨过块边界的请求要分段。

[自己拆一次](labs/layout.md)

</section>

<section data-concept markdown="1">

## 条带与副本链

一个文件的多个 chunk 按布局散到不同链。同一个 chunk 的各份副本保存在同一链的多个目标上。

[对照条带公式](guide/layout.md#layout-example)

</section>

<section data-concept markdown="1">

## CRAQ 写入与提交 { #craq-commit }

写入从 Head 逐跳传播，由 Tail 先提交，再向前回传确认。

[推进一次写入](labs/craq.md)

</section>

<section data-concept markdown="1">

## 未提交读 { #uncommitted-read }

本地的提交版本与更新版本不同时，3FS 默认返回 `kChunkNotCommit`。显式放宽读取可以读到待提交版本。

[对照论文和实现](guide/craq.md#pending-read)

</section>

<section data-concept markdown="1">

## 链版本与故障切换 { #chain-version }

链版本描述链的成员和状态。Mgmtd 调整链时递增版本，节点已经切换时会拒绝旧版本请求。

[模拟路由刷新](labs/failover.md)

</section>

<section data-concept markdown="1">

## 文件长度的可见性 { #file-length }

写入时 inode 长度可能滞后。3FS 通过周期性上报推进长度，并可在关闭或同步时校准。

[查看长度更新时机](guide/layout.md#length-visibility)

</section>

<section data-concept markdown="1">

## 吞吐量、IOPS 与尾延迟 { #performance }

字节带宽、操作频率和慢请求耗时回答不同问题。解读结果前记录块大小、并发、读写模式和缓存条件。

[设计一次基准测试](guide/review.md#perf-plan)

</section>

</div>

</div>
