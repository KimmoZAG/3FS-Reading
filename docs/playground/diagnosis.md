---
title: 路由与性能诊断
---

# 路由与性能诊断

追踪链版本更新落后的请求，再用模拟指标定位吞吐量和尾延迟的瓶颈。最后把证据串起来，恢复一次失败的训练样本读取。

<div class="play-progress" data-play-progress hidden></div>

## 链版本如何传播 { #route-delay }

B 离线后，Mgmtd 发布链 v2，A 已装载，C 还持有 v1。试着转发和刷新，观察新路由没有同时到达两端时会发生什么。

<div class="play-sim" data-play-sim="route-delay"><noscript>开启 JavaScript 运行路由传播模型。</noscript></div>

[比较客户端缓存过期时的故障切换](../labs/failover.md)

## 换算 IOPS 与吞吐量 { #rate-math }

调节请求大小和每秒操作数，让小块和大块两种请求达到相同的字节带宽。这里用大小固定的请求做单位换算。

<div class="play-sim" data-play-sim="rate-math"><noscript>开启 JavaScript 使用吞吐量计算器。</noscript></div>

[复习三个性能指标](../guide/intro.md#metrics)

## 找出存储或网络瓶颈 { #bandwidth-cap }

用给定的 SSD、网络和客户端带宽上限估算读吞吐。按住滑块或用方向键改变配置，找出谁限制了当前吞吐量。

<div class="play-sim" data-play-sim="bandwidth-cap"><noscript>开启 JavaScript 运行带宽模型。</noscript></div>

[用真实负载设计测量](../guide/review.md#perf-plan)

## 几笔慢请求改变 P99？ { #tail-latency }

给 100 笔 I/O 注入少量慢样本。P99 取排序后第 99 笔，观察平均值和 P99 对同一变化的反应。

<div class="play-sim" data-play-sim="tail-latency"><noscript>开启 JavaScript 运行尾延迟模型。</noscript></div>

[对照小块随机读的测量方法](../guide/review.md#perf-plan)

## 排查一次失败的跨块读 { #incident }

训练应用从 500 KiB 处读取 40 KiB。打开文件成功，分给链 B 的请求也完成了。跟踪剩下 28 KiB 的失败请求，使用证据决定下一步操作。

<div class="play-sim" data-play-sim="incident"><noscript>开启 JavaScript 运行跨块读诊断。</noscript></div>

[核对跨块例题](../guide/review.md#review-case) · [回到实验台](index.md)
