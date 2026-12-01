# 故障切换与路由版本 { #failover-experiment }

模拟 Mgmtd 确认 B 离线。保持客户端缓存不变，比较在刷新路由前后发送写请求的结果。

<noscript><p>开启 JavaScript 可运行实验。静态流程见读写与 CRAQ 一章。</p></noscript>

<div class="reading-widget" data-failover-widget hidden>
  <dl class="route-versions">
    <div><dt>Mgmtd 发布的链版本</dt><dd id="server-chain-version">v1</dd></div>
    <div><dt>客户端缓存的链版本</dt><dd id="client-chain-version">v1</dd></div>
  </dl>
  <ol class="failure-chain" aria-label="当前链顺序">
    <li data-target="A"><b>目标 A</b><span>serving · 链头</span></li>
    <li data-target="B"><b>目标 B</b><span>serving · 中间目标</span></li>
    <li data-target="C"><b>目标 C</b><span>serving · 链尾</span></li>
  </ol>
  <div class="widget-actions">
    <button class="widget-button primary" id="fault-offline" type="button">模拟 B 离线</button>
    <button class="widget-button" id="fault-send" type="button">发送写请求</button>
    <button class="widget-button" id="fault-refresh" type="button" disabled>刷新路由</button>
    <button class="widget-button" id="fault-reset" type="button">重置</button>
  </div>
  <p class="read-result" id="fault-result" role="status">当前 A、B、C 都可服务，客户端和服务端使用同一链版本。</p>
</div>

## 观察结果

1. 先发送一次写请求，确认转发顺序为 A、B、C。
2. 模拟 B 离线，再发一次。注意客户端仍带旧版 `v1`，链头已装载 `v2`。
3. 刷新路由并重试，观察链头按新成员把请求转发给 C。

此处演示路由版本检查和转发。[对照链状态变化](../guide/craq.md#chain-failure) · [开始章节测验](../quiz.md)
