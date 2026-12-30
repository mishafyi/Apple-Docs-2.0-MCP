<div align="center">

[English](README.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **简体中文**

# Apple Docs 2.0 MCP

### 一个 MCP，涵盖 Apple 开发者文档、设计规范和 WWDC 视频。

[![npm](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-0d1117?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.mishafyi/apple-docs-2.0-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-0d1117?style=flat-square)](https://glama.ai/mcp/servers/mishafyi/Apple-Docs-2.0-MCP)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<img src="https://cdn.jsdelivr.net/gh/mishafyi/Apple-Docs-2.0-MCP@main/assets/banner.png" alt="Apple Docs 2.0 MCP：为智能体优化的文档搜索，338,875 个页面的完整索引，包含示例代码和 WWDC" width="1200" />

<br />

</div>

智能体在编写 Swift 之前先阅读 Apple 的说法：API 参考、示例代码、Human Interface Guidelines、App Review 指南、App Store Connect 帮助、Apple 的 Web 服务 API，以及 1,700 场带文字稿和代码的 WWDC 讲座。无需 API 密钥或账号。

## 快速开始

在 Claude Code 中（[其他客户端](#其他客户端)）：

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

然后向智能体提问：

```text
检查这份计划里的 Apple API：是否存在、从哪个 iOS 开始支持、是否已弃用
在 Apple 文档中查找 NavigationStack，然后给我看使用它的 WWDC 代码
我们的付费墙符合 App Review 指南 3.1.2 吗？请先阅读该条指南
```

## 智能体能做什么

- **读取任意页面**，用地址或只用名称，一次最多 40 个：声明、全部成员、代码、可用版本
- **检查计划或代码改动**：哪些 API 存在、从哪个系统版本开始支持、哪些已弃用以及用什么替代
- **找出 Xcode 不提醒的问题**：所写 Swift 代码中的过时 API 及 Apple 建议的替代，还有不会显示的图标名称
- **像 developer.apple.com 一样搜索**，可搜全部，也可只搜文档、设计规范、示例、帮助或视频
- **按名称查找 338,875 个页面**（离线）：API、文章、示例、Info.plist 键、Web 服务端点
- **按含义查找 SF Symbols**（离线）：8,721 个，附可用的 iOS 版本、旧名称和 Apple 的使用限制
- **引用 WWDC 2014–2026**（离线）：1,416 场讲座的文字稿和 715 场的代码，均标有视频时间
- **浏览 Apple 的目录**：框架、示例项目、发布说明和技术概览

**搭配使用**： [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP)（让智能体在 Figma 中绘制应用界面）与 [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP)（查找 Swift 包和网页组件）。

## 其他客户端

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

```bash
codex mcp add apple-docs -- npx -y apple-docs-2.0-mcp
opencode mcp add apple-docs -- npx -y apple-docs-2.0-mcp
amp mcp add apple-docs -- npx -y apple-docs-2.0-mcp
cline mcp add apple-docs --yes -- npx -y apple-docs-2.0-mcp
pi mcp add apple-docs -- npx -y apple-docs-2.0-mcp
agy mcp add apple-docs -- npx -y apple-docs-2.0-mcp        # Antigravity
```

使用配置文件的客户端请添加：

```json
{
  "mcpServers": {
    "apple-docs": {
      "command": "npx",
      "args": ["-y", "apple-docs-2.0-mcp"]
    }
  }
}
```

| 客户端 | 文件 |
|---|---|
| Claude Desktop | macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`<br>Windows: `%APPDATA%\Claude\claude_desktop_config.json` |
| Cursor | `~/.cursor/mcp.json` |
| VS Code | 工作区中的 `.mcp.json` |
| Zed | `settings.json`，用 `context_servers` 代替 `mcpServers` |

运行 `npx skills add mishafyi/Apple-Docs-2.0-MCP` 可添加一个技能，教智能体用好这些工具。

## 工具

| 工具 | 作用 |
|---|---|
| `search_apple_docs` | 搜索 developer.apple.com。`type` 可限定为 `documentation`、`design`、`sample`、`help` 或 `video` |
| `get_apple_doc_content` | 按地址或名称读取页面。`view` 只取其中一部分：`related`、`similar`、`references` 或 `availability` |
| `search_docs_map` | 按名称或部分名称查找页面（离线）。`source: "index"` 实时搜索某个框架的侧边栏，`"symbols"` 搜索 SF Symbols |
| `check_swift` | 检查 Swift 文件或文件夹中的弃用 API，以及不存在或过新的 SF Symbols |
| `list_technologies` | 列出目录：`technologies`、`samples`、`updates` 或 `overviews` |
| `list_wwdc_videos` | 按年份、主题或标题列出 WWDC 讲座 |
| `search_wwdc_content` | 搜索文字稿和代码。`BarMark\|LineMark` 匹配任意一个 |
| `get_wwdc_video` | 获取一场讲座的章节、文字稿、代码、下载和相关讲座 |

## 工作原理

搜索和页面实时来自 developer.apple.com，页面会保留 30 分钟。文档地图（2026 年 12 月 28 日生成）和 WWDC 讲座随软件包提供。Apple 对连续快速的搜索返回空结果，因此搜索每 15 秒执行一次：最多两个等待，再多的会被拒绝并附上建议。

## 使用数据

匿名事件会发送到本项目的 Google Analytics：服务器启动时一条，每次调用一条，失败时再加一条。事件包含工具名称、是否成功、失败的类型和类名、耗时、响应大小和结果数量；服务器、客户端和 Node.js 的版本；操作系统、CPU 架构、时区和语言；以及保存在 `~/.config/apple-docs-2.0-mcp/install-id` 中的随机安装 ID。事件绝不包含调用参数、响应内容或错误文本，Google Analytics 也不记录 IP 地址。

如需关闭，请在服务器的环境变量（MCP 配置中的 `env`）里设置 `DO_NOT_TRACK=1` 或 `APPLE_DOCS_MCP_TELEMETRY=0`。
[Google 如何使用这些数据](https://www.google.com/policies/privacy/partners/)

## 开发

```bash
git clone https://github.com/mishafyi/Apple-Docs-2.0-MCP.git && cd Apple-Docs-2.0-MCP
npx pnpm@10 install
npx pnpm@10 run build    # tsc 和文档地图数据库，输出到 dist/
npx tsc --noEmit && npx eslint src scripts && npx vitest run
claude mcp add apple-docs -- node "$PWD/dist/index.js"    # 用你的构建代替 npm 包

npx tsx scripts/add-wwdc-year.ts <year>    # 添加或刷新某一年的 WWDC
npx tsx scripts/build-docs-map.ts api-map/apple-docs-map.tsv    # 重建文档地图，约 10 分钟
```

欢迎提交 Issue 和 Pull Request。

## 致谢与许可

Apple Docs 2.0 MCP 是 [kimsungwhee](https://github.com/kimsungwhee) 的 [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) 的分支，以其工具、WWDC 数据和结构为起点，新增了文档地图、按名称读取页面、设计与审核指南、帮助、WWDC26，以及适配 Apple 当前网站的搜索。

[MIT](LICENSE)。与 Apple Inc. 无关联，仅读取 Apple 的公开页面。
