# 认识 3FS { #intro }

想象几百个计算节点都要从同一组文件随机取样。共享存储既要跟得上并发读取，也要让应用继续使用熟悉的文件接口。

## 3FS 服务哪些工作负载？ { #workloads }

3FS 全称 Fire-Flyer File System，是 DeepSeek 开源的高性能分布式文件系统。计算节点通过同一文件命名空间访问远端数据。存储节点上的 SSD 分担 I/O，RDMA 网络负责高速传输。

| 工作负载 | 常见的读写行为 | 值得关注的指标 |
| --- | --- | --- |
| 训练样本读取 | 多个数据加载器并发从大文件里随机取样 | 小块读取的 IOPS、P99 延迟和 GPU 等待时间 |
| 训练检查点 | 多个 worker 集中写出模型和优化器状态 | 聚合写入带宽与同步完成时间 |
| 推理 KVCache | 将已有缓存写入共享存储，供后续请求读取 | 缓存命中率、取回延迟与存储容量 |

## 先分清三个指标 { #metrics }

**吞吐量**是单位时间传输的字节数，**IOPS** 是单位时间完成的操作数，**延迟**是一笔 I/O 的等待时间。上游公布的约 **6.6 TiB/s** 是 180 台存储节点在特定大块读压测中的聚合结果。比较结果时一起看请求大小、并发和硬件条件。[官方 README 的性能测试][performance]

??? question "自测 · 小随机读变慢时，应该额外看什么？"

    看相同块大小和并发下的 IOPS、P95/P99 延迟，以及数据加载器能否及时把样本交给 GPU。

<div class="course-checkpoint">
  <button type="button" class="md-button" data-mark="intro" aria-pressed="false" hidden>标记本章已完成</button>
  <span data-progress-summary role="status" hidden></span>
</div>

[performance]: https://github.com/deepseek-ai/3FS/blob/2dcbff518ea53be75c9702d2736134c021f9643d/README.md#performance
