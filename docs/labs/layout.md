# 跨块读取与条带映射 { #layout-experiment }

给定一个含 8 个等长 chunk 的教学文件，输入起点和长度，查看每段数据的块内偏移及目标链。文件区间以 KiB 表示，包含起点，终点除外。

<noscript><p>开启 JavaScript 可运行实验。默认例题的推导见文件与数据布局一章。</p></noscript>

<div class="reading-widget" data-layout-widget hidden>
  <div class="layout-controls">
    <label for="chunk-size">Chunk 大小
      <select id="chunk-size">
        <option value="64">64 KiB</option>
        <option value="128">128 KiB</option>
        <option value="256" selected>256 KiB</option>
        <option value="512">512 KiB</option>
        <option value="1024">1024 KiB</option>
      </select>
    </label>
    <label for="stripe-size">条带宽度
      <select id="stripe-size">
        <option value="1">1 条链</option>
        <option value="2">2 条链</option>
        <option value="3" selected>3 条链</option>
        <option value="4">4 条链</option>
      </select>
    </label>
    <label for="file-offset">起点（KiB）
      <input id="file-offset" type="number" min="0" max="2047" step="1" value="500" inputmode="numeric" aria-describedby="offset-range">
    </label>
    <label for="read-length">长度（KiB）
      <input id="read-length" type="number" min="1" max="1548" step="1" value="40" inputmode="numeric" aria-describedby="offset-range">
    </label>
  </div>
  <p class="widget-hint" id="offset-range"></p>
  <div class="widget-actions" role="group" aria-label="读取示例">
    <button class="widget-button" type="button" data-layout-preset="cross">跨块读取</button>
    <button class="widget-button" type="button" data-layout-preset="aligned">对齐读取</button>
  </div>
  <div class="chunk-map" id="chunk-grid" role="group" aria-label="文件的数据块"></div>
  <div class="widget-table" id="layout-table" role="region" aria-label="拆分结果" tabindex="0">
    <table>
      <thead><tr><th scope="col">文件区间</th><th scope="col">Chunk</th><th scope="col">块内偏移</th><th scope="col">长度</th><th scope="col">链</th></tr></thead>
      <tbody id="layout-segments"></tbody>
    </table>
  </div>
  <p class="read-result" id="layout-calculation" role="status"></p>
</div>

## 观察结果

1. 先复算默认值。读取区间 `[500, 540)` 被边界 512 切为 12 KiB 和 28 KiB。
2. 把条带宽度改成 2。比较块号、分段长度和目标链哪一项发生了变化。
3. 选「对齐读取」，再把长度增加 1 KiB，观察何时出现第二段。

[对照第 03 章的公式](../guide/layout.md#layout-example) · [下一项 · CRAQ 链式复制](craq.md)
