---
title: 互动实验台
hide:
  - toc
---

<div class="play-hero" markdown="1">

# 3FS 互动实验台

沿着一次训练样本读取，亲手走过查目录、拆请求、链式复制和故障恢复。切换配置、发起请求，再用结果检验自己的判断。

[开始第一个模块](requests.md#path-walk){ .md-button .md-button--primary data-play-start="" }
[查看三个完整实验](../labs/index.md){ .md-button }

<div class="play-progress" data-play-progress hidden></div>

</div>

## 选择练习路线

<div class="play-catalog" markdown="1">

<section markdown="1">

### 请求与文件布局

从文件名走到 inode，再决定数据落在哪些链上。

1. [逐段查找文件路径](requests.md#path-walk){ data-play-link="path-walk" }
2. [原子移动目录](requests.md#atomic-rename){ data-play-link="atomic-rename" }
3. [USRBIO 环形队列](requests.md#usrbio-ring){ data-play-link="usrbio-ring" }
4. [条带分布与副本开销](requests.md#stripe-cost){ data-play-link="stripe-cost" }
5. [文件长度的可见性](requests.md#inode-size){ data-play-link="inode-size" }

</section>

<section markdown="1">

### 副本与一致性

排布存储目标，观察写入竞争、版本窗口和恢复状态。

1. [把副本分散到不同节点](replicas.md#placement){ data-play-link="placement" }
2. [把热点读分给可读副本](replicas.md#read-balance){ data-play-link="read-balance" }
3. [两个客户端写同一个 chunk](replicas.md#head-lock){ data-play-link="head-lock" }
4. [CRAQ 与 3FS 读版本对照](replicas.md#read-versions){ data-play-link="read-versions" }
5. [让恢复中的目标重新可读](replicas.md#target-recovery){ data-play-link="target-recovery" }

</section>

<section markdown="1">

### 路由与性能诊断

重放失败请求，找出带宽瓶颈与拖慢读取的少数样本。

1. [链版本如何传播](diagnosis.md#route-delay){ data-play-link="route-delay" }
2. [换算 IOPS 与吞吐量](diagnosis.md#rate-math){ data-play-link="rate-math" }
3. [找出存储或网络瓶颈](diagnosis.md#bandwidth-cap){ data-play-link="bandwidth-cap" }
4. [几笔慢请求改变 P99？](diagnosis.md#tail-latency){ data-play-link="tail-latency" }
5. [排查一次失败的跨块读](diagnosis.md#incident){ data-play-link="incident" }

</section>

</div>

每个模块都有操作目标。通关记录保存在当前浏览器，可以随时重做实验。
