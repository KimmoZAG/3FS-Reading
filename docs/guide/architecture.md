# 系统架构 { #architecture }

Meta 回答文件是谁、如何定位。Storage 回答字节在哪里、哪个版本可读。Mgmtd 让客户端和服务共享集群路由。

## 四个组件如何协作 { #architecture-components }

| 组件 | 职责 |
| --- | --- |
| **Client** | 应用通过 FUSE 挂载使用文件接口。客户端结合文件布局和路由计算要访问的存储链。 |
| **Meta** | 处理路径查找、属性、权限和目录操作。目录项与 inode 持久化在 FoundationDB，Meta 实例按无状态方式设计。 |
| **Storage** | 管理本地 SSD 上的存储目标（target），提供 chunk 读、写和复制。一个 SSD 可以承载多个 target。 |
| **Mgmtd** | 收集服务心跳，维护成员和链配置，并向客户端与服务提供路由。主 Mgmtd 负责更新链。 |

## 跟踪一次文件读取 { #request-trace }

1. **定位文件。** 解析路径或刷新属性时，客户端向 Meta 请求 inode 和布局。FUSE 的查找和打开路径可以复用缓存。
2. **计算路由。** 客户端按 chunk 边界拆分读区间，再结合布局和 Mgmtd 提供的路由选择目标链。
3. **读取数据。** 客户端直接请求可读的 Storage 副本。Storage 从本地 SSD 取出字节并返回。

<figure class="topology" data-topology aria-label="3FS 请求路径示意图">
  <div class="topology-header">
    <strong>请求路径</strong>
    <div class="topology-controls" role="group" aria-label="选择请求类型" hidden>
      <button type="button" data-path="open" aria-pressed="true">open()</button>
      <button type="button" data-path="read" aria-pressed="false">read()</button>
      <button type="button" data-path="write" aria-pressed="false">write()</button>
      <button type="button" data-path="routing" aria-pressed="false">路由</button>
    </div>
  </div>
  <div class="topology-map">
    <canvas aria-hidden="true"></canvas>
    <div class="topology-node" data-node="client"><span>CLIENT</span><b>客户端</b></div>
    <div class="topology-node" data-node="meta"><span>META</span><b>元数据服务</b></div>
    <div class="topology-node" data-node="manager"><span>MGMTD</span><b>集群管理</b></div>
    <div class="topology-node" data-node="storage"><span>STORAGE</span><b>存储服务</b></div>
    <div class="topology-node endpoint" data-node="foundation"><span>持久化</span><b>FoundationDB</b></div>
    <div class="topology-node endpoint" data-node="ssd"><span>数据块</span><b>NVMe SSD</b></div>
  </div>
  <figcaption class="topology-caption" aria-live="polite"><span id="path-phase">元数据</span><span id="path-caption">路径需要解析时，客户端向 Meta 查询 inode 和布局。</span></figcaption>
</figure>

## FUSE 和 USRBIO 怎样分工？ { #usrbio }

普通应用通过 FUSE 的挂载路径发起文件操作。USRBIO 提供共享内存的数据通道。应用打开文件并注册 fd，用 `Iov` 存放数据，通过 `Ior` 提交异步请求并回收完成项。这样可以减少应用与 FUSE 进程之间的数据搬运，也可以批量派发多笔 I/O。

!!! tip "定位一次延迟"

    如果 `stat()` 慢，先观察客户端缓存与 Meta 请求。如果文件打开后的随机读慢，再看 I/O 并发、Storage 延迟和网络。[查看读写测量方案](review.md#perf-plan)

[官方架构说明][design] · [USRBIO API 参考][api]

??? question "自测 · Meta 重启后，目录项从哪里读回？"

    目录项与 inode 持久化在 FoundationDB。客户端可在有可用实例时切换 Meta 服务。

<div class="course-checkpoint">
  <button type="button" class="md-button" data-mark="architecture" aria-pressed="false" hidden>标记本章已完成</button>
  <span data-progress-summary role="status" hidden></span>
</div>

[design]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/docs/design_notes.md#design-and-implementation
[api]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/src/lib/api/UsrbIo.md
