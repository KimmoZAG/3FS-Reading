# 动手复盘 { #review }

把文件布局、路由和复制串起来。先写下自己的推导，再用实验或源码核对。

## 练习题 · 读取一个跨块样本 { #review-case }

文件采用 256 KiB chunk，链列表为 `[A, B, C]`。应用从 **500 KiB** 处读取 **40 KiB**。此时链 C 的中间目标刚收到新版本，链尾还未提交。

1. 计算两段读取各自的 chunk 序号、块内偏移、长度与链。
2. 如果链 C 的读请求被派给中间目标，默认读会返回什么？
3. 用两句话复述 Meta、Mgmtd 和 Storage 在这次读取中各负责什么。

[用条带实验核对偏移](../labs/layout.md) · [用复制实验核对状态](../labs/craq.md)

??? question "展开参考答案"

    第一段在 chunk 1、链 B，从块内偏移 244 KiB 读 12 KiB。第二段在 chunk 2、链 C，从块首读剩余 28 KiB。

    链 C 的中间目标本地有未提交更新，默认读返回 `kChunkNotCommit`，客户端可重试。Meta 提供布局，Mgmtd 提供链路由，客户端用两份信息定位 Storage 并读出字节。

## 为两类负载设计测量 { #perf-plan }

| 场景 | 测量方法 | 记录指标 |
| --- | --- | --- |
| 训练样本的小随机读 | 固定块大小和任务数，逐步增加队列深度。可用 4 KiB 请求作一组对照。 | IOPS、P99 和数据加载器的等待情况 |
| 检查点并行写入 | 复现多个 worker 同时写不同文件。可用 1 MiB 请求测试大块写带宽。 | 聚合写入带宽、最慢 worker 用时、同步完成时间 |

记录客户端数、链与副本数、接口（FUSE 或 USRBIO）、块大小和缓存条件。每次只改一个参数。同为 1 GiB/s，4 KiB 对应约 26 万 IOPS，1 MiB 对应 1024 IOPS，很可能触及不同的瓶颈。

## 延伸到真实集群 { #cluster-reading }

官方指南以一组 Linux 节点为例，使用 RDMA 网络、NVMe SSD、FoundationDB 和监控依赖。可以先画出服务拓扑，再找到创建 target、上传 chain table 和挂载 FUSE 的步骤。具备配套环境后，可以用 USRBIO 的 fio 引擎控制块大小与并发度。

[官方部署指南][deploy] · [USRBIO fio 文档][fio]

<div class="course-checkpoint" markdown="1">
<button type="button" class="md-button" data-mark="review" aria-pressed="false" hidden>标记本章已完成</button>
<span data-progress-summary role="status" hidden></span>

[开始章节测验](../quiz.md){ .md-button .md-button--primary }

</div>

[deploy]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/deploy/README.md
[fio]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/benchmarks/fio_usrbio/README.md
