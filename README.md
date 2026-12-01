# 3FS-Reading

[打开 3FS 中文学习手册](https://kimmozag.github.io/3FS-Reading/)

从一次文件读写入手，学习 DeepSeek 的 Fire-Flyer File System（3FS）。文档用 Markdown 编写，经 Zensical 生成导航、目录和全文搜索。课程引用固定在上游提交 [`2dcbff5`](https://github.com/deepseek-ai/3FS/tree/2dcbff518ea53be75c9702d2736134c021f9643d)。

- [十二个核心知识点](https://kimmozag.github.io/3FS-Reading/concepts/)
- [15 个互动模块](https://kimmozag.github.io/3FS-Reading/playground/)，从路径查找和 I/O 队列练到链路恢复与性能诊断
- [跨块与条带、CRAQ、故障切换实验](https://kimmozag.github.io/3FS-Reading/labs/)
- [六题章节测验](https://kimmozag.github.io/3FS-Reading/quiz/)

| 章节 | 内容 |
| --- | --- |
| 01 认识 3FS | 共享存储、AI 负载与性能指标 |
| 02 系统架构 | FUSE / USRBIO、Meta、Storage 与 Mgmtd |
| 03 文件与数据布局 | inode、chunk、条带与副本链 |
| 04 读写与 CRAQ | 写入传播、提交确认、未提交读和链变更 |
| 05 从源码读起 | 跟踪元数据、读、写三条路径 |
| 06 动手复盘 | 跨块练习、测试方案与集群部署资料 |

## 仓库结构

| 路径 | 内容 |
| --- | --- |
| `zensical.toml` | 发布地址、导航、主题和静态资源配置 |
| `docs/guide/` | 六章课程和源码导读 |
| `docs/playground/` | 互动实验台与三条练习路线 |
| `docs/labs/`、`docs/quiz.md` | 实验与自测的说明和控件 |
| `docs/assets/` | 实验、测验、进度保存和旧链接跳转的样式与脚本 |
| `.github/workflows/deploy-pages.yml` | 构建、校验和发布 |

## 本地预览

在仓库根目录使用 Python 3.11 或以上版本创建虚拟环境。以下命令适用于 Windows PowerShell。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m zensical serve
```

macOS 或 Linux 上将 `.\.venv\Scripts\python.exe` 换成 `.venv/bin/python`。在浏览器打开服务启动时打印的地址。改动 Markdown 后预览会重新构建。学习进度保存在当前浏览器中。

## GitHub Pages

Pages 发布源为 **GitHub Actions**。将文档、Zensical 配置、依赖或部署脚本的变更推送到 `main`，工作流会安装固定版本的 Zensical，用 `zensical build --clean --strict` 构建，再校验生成页面的本地链接、锚点和资源。通过后将 `site/` 上传到 GitHub Pages。也可在 [发布工作流](https://github.com/KimmoZAG/3FS-Reading/actions/workflows/deploy-pages.yml) 中选择 **Run workflow** 手动发布。
