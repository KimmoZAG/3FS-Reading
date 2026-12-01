---
hide:
  - toc
---

# 章节测验 { #quiz }

六题检验你能否解释请求路径、版本和测量指标。选择答案后会立即给出解释和复习入口。

<noscript><p>开启 JavaScript 可即时查看反馈，也可在每章中展开自测。</p></noscript>

<form class="quiz-form" data-course-quiz hidden>
  <div class="quiz-summary">
    <p id="quiz-score" role="status">已答 0 / 6 · 正确 0</p>
    <button class="widget-button" type="button" id="quiz-reset">重做测验</button>
  </div>

  <fieldset class="quiz-card" data-question data-answer="b">
    <legend>01 · 小随机读变慢时，先额外看哪些数据？</legend>
    <label><input type="radio" name="question-1" value="a">只看集群的峰值带宽</label>
    <label><input type="radio" name="question-1" value="b">看该块大小下的 IOPS 和 P99 延迟</label>
    <label><input type="radio" name="question-1" value="c">只统计文件数量</label>
    <div class="quiz-feedback" hidden data-search-exclude><strong></strong><p>小请求可能受每秒操作数和慢请求影响。对照时要固定块大小与并发。</p><a href="guide/intro.md#metrics">回看性能指标</a></div>
  </fieldset>
  <fieldset class="quiz-card" data-question data-answer="a">
    <legend>02 · 客户端已取得文件布局和路由，普通数据读可以发往哪里？</legend>
    <label><input type="radio" name="question-2" value="a">对应链的可读 Storage 目标</label>
    <label><input type="radio" name="question-2" value="b">FoundationDB</label>
    <label><input type="radio" name="question-2" value="c">Mgmtd</label>
    <div class="quiz-feedback" hidden data-search-exclude><strong></strong><p>客户端用布局和路由把请求发给可读副本，Storage 从本地存储读出字节。</p><a href="guide/architecture.md#request-trace">回看请求路径</a></div>
  </fieldset>
  <fieldset class="quiz-card" data-question data-answer="c">
    <legend>03 · 256 KiB 每块，从 500 KiB 读 40 KiB，第一段有多长？</legend>
    <label><input type="radio" name="question-3" value="a">40 KiB</label>
    <label><input type="radio" name="question-3" value="b">28 KiB</label>
    <label><input type="radio" name="question-3" value="c">12 KiB</label>
    <div class="quiz-feedback" hidden data-search-exclude><strong></strong><p>第一段到 512 KiB 结束，长度是 512 − 500 = 12 KiB。第二段读剩下的 28 KiB。</p><a href="labs/layout.md">到实验中复算</a></div>
  </fieldset>
  <fieldset class="quiz-card" data-question data-answer="a">
    <legend>04 · Tail 已提交 v2、Mid 仍待提交，默认读 Mid 会怎样？</legend>
    <label><input type="radio" name="question-4" value="a">收到 kChunkNotCommit，客户端可重试</label>
    <label><input type="radio" name="question-4" value="b">直接返回 v2</label>
    <label><input type="radio" name="question-4" value="c">直接返回已提交的 v1</label>
    <div class="quiz-feedback" hidden data-search-exclude><strong></strong><p>3FS 的本地读检查发现提交版本与更新版本不同，会要求客户端重试。确认回传后 Mid 可返回 v2。</p><a href="guide/craq.md#pending-read">回看未提交读</a></div>
  </fieldset>
  <fieldset class="quiz-card" data-question data-answer="b">
    <legend>05 · Storage 已切到链 v2，携带旧链 v1 的写请求会怎样？</legend>
    <label><input type="radio" name="question-5" value="a">在新链上按旧版本继续写</label>
    <label><input type="radio" name="question-5" value="b">版本检查拒绝请求，客户端可刷新路由重试</label>
    <label><input type="radio" name="question-5" value="c">等待旧副本完成 chunk 提交就能继续</label>
    <div class="quiz-feedback" hidden data-search-exclude><strong></strong><p>请求携带的链版本和节点当前版本要匹配。刷新路由后，可用同一链 ID 按新成员发起写入。</p><a href="labs/failover.md">重演故障切换</a></div>
  </fieldset>
  <fieldset class="quiz-card" data-question data-answer="c">
    <legend>06 · 数据块已提交，另一客户端为什么仍可能看到旧文件长度？</legend>
    <label><input type="radio" name="question-6" value="a">所有文件读取都由链尾处理</label>
    <label><input type="radio" name="question-6" value="b">Mgmtd 尚未分配新的链版本</label>
    <label><input type="radio" name="question-6" value="c">inode 长度通过独立的元数据路径更新</label>
    <div class="quiz-feedback" hidden data-search-exclude><strong></strong><p>副本提交和 inode 长度更新经过不同路径。打开写入期间，长度上报可能晚于块提交。</p><a href="guide/layout.md#length-visibility">回看文件长度一节</a></div>
  </fieldset>
</form>
