<div align="center">

[English](README.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **简体中文**

# Apple Docs 2.0 MCP

### 一个 MCP，覆盖 Apple 开发者文档、设计规范与 WWDC 讲座。

**正在用 Agent 构建你的下一个 iOS 应用？让它先读 Apple 官方文档：更少重写，更少打断。**

[![npm version](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![MCP tools](https://img.shields.io/badge/MCP-7_tools-5c4ee5?style=flat-square)](#️-可用工具)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-0d1117?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.mishafyi/apple-docs-2.0-mcp)
[![skills.sh](https://skills.sh/b/mishafyi/apple-docs-2.0-mcp?style=flat-square)](https://skills.sh/mishafyi/apple-docs-2.0-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-0d1117?style=flat-square)](https://glama.ai/mcp/servers/mishafyi/Apple-Docs-2.0-MCP)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

[快速开始](#-快速开始) · [2.0 新特性](#-20-新特性) · [安装](#-安装) · [使用示例](#-使用示例) · [工具](#️-可用工具) · [架构](#️-架构) · [开发](#-开发)

<code>npx -y apple-docs-2.0-mcp</code>

<br />

<img src="https://cdn.jsdelivr.net/gh/mishafyi/Apple-Docs-2.0-MCP@main/assets/banner.png" alt="Apple Docs 2.0 MCP: doc search optimized for agents, a complete index of 338,875 pages, and Sample Code with WWDC included" width="1200" />

</div>

---

通过 Model Context Protocol 为 AI 助手提供 Apple Developer Documentation：涵盖 API 参考、文章、示例代码、教程、Human Interface Guidelines、App Store Connect Help、Web 服务 API（App Store Connect API、App Store Server API 等）以及 1,700 场附带字幕和代码的 WWDC 讲座，适用于 Claude、Cursor、VS Code 或任意 MCP 客户端。

Apple Docs 2.0 MCP 基于 [kimsungwhee](https://github.com/kimsungwhee) 开发的 [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) 分支改进而来，增加了新功能、修复了现有问题，并引入了全新工具。

## 🚀 快速开始

### Claude Desktop（推荐）

将以下内容添加到 Claude Desktop 配置文件中：

**macOS**：`~/Library/Application Support/Claude/claude_desktop_config.json`  
**Windows**：`%APPDATA%\Claude\claude_desktop_config.json`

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

> **注意**：如果遇到仍在使用旧版本的问题，可以加上 `@latest` 强制使用最新版本：
> ```json
> "args": ["-y", "apple-docs-2.0-mcp@latest"]
> ```

重启 Claude Desktop，即可开始询问有关 Apple API 的问题！

### Claude Code

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

### Cursor · VS Code

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

### 向你的 Agent 提问

```text
Check every Apple API in this plan against the docs: does it exist, since which iOS version, is it deprecated?
```

```text
Look up NavigationStack in Apple's docs, then show me the WWDC code that uses it.
```

```text
Does our paywall meet App Review guideline 3.1.2? Read the guideline first.
```

## 🆕 2.0 新特性

Apple Docs 2.0 MCP 保留了 Apple Docs MCP 1.0.26 的全部能力，并修复了失效或返回不完整的问题，让你的助手依据 Apple 官方文档作答，而不是靠猜测。

### 🔍 真正能搜出结果的搜索

`search_apple_docs` 已修复：现在它使用与 Apple 官网相同的搜索服务，因此助手能拿到你在 developer.apple.com 上看到的同款结果——包括 API 参考、文章、示例代码、设计规范、App Store Connect Help 和 WWDC 视频。而在原版中，自 Apple 改版搜索页面后，搜索一直返回空结果。

询问某个 API、设计规范或 App Store 流程时，助手会先搜索，再阅读找到的页面。

### 🗺️ 按名称直达任意页面

新增的 `search_docs_map` 工具可离线按名称（或部分名称）查找 338,875 个页面中的任意一个：

- API 符号：类型、方法、属性、枚举成员、宏
- 文章与示例代码
- Info.plist 与 entitlement 键
- Web 服务接口，例如 App Store Connect API 的各个端点
- Human Interface Guidelines 与 App Store Connect Help 页面

当你从代码或报错信息里已经知道名称时，用它可以直接打开对应页面。

### 📄 完整的文档页面

页面内容完整呈现，与 Apple 官网一致：每个方法和属性都带有完整签名（例如 `var view: UIView!`，而不只是 `view`），包含类型的继承与遵循关系、相关 API 以及支持的系统版本。2.0 还支持读取 Human Interface Guidelines、教程、App Store Connect Help，以及包含参数和响应结构的 App Store Connect API 接口文档。

询问任意 API、设计规范或 App Store Connect 主题时，助手会先通读完整页面，再回答或编写代码。

### 🎥 WWDC 2014–2026，附带代码

内置 1,700 场讲座（包含 WWDC26），全部支持离线访问：其中 1,416 场带有逐段时间戳字幕，480 场带有章节目录，715 场带有代码示例（每段代码均标注了在视频中出现的时间点）。讲座分类与 Apple 官网保持一致。

询问某项新 API 的用法时，助手可以直接引用介绍它的 WWDC 讲座及其中代码。

### 📋 完整的框架列表

原版的技术列表在 200 条之后就会截断，导致整个分类（Graphics and Games、Media、System、Web）完全无法显示，其符号搜索还会混入带有失效链接的标题。2.0 会列出全部内容、标明处于 Beta 阶段的框架，并支持按主题查找框架：例如搜索“Machine learning”会返回 Core ML、Create ML、Foundation Models、Vision 等。

询问某项任务（如机器学习或音频处理）适合哪些框架时，助手可以在完整列表中进行对比。

### 🛠️ 为稳定运行而设计

依赖保持最新，请求模拟常规浏览器并自动排队限流（请求过快时 Apple 会返回空搜索结果），请求失败时自动重试，并配有 207 项自动化测试。原版 README 中的全部 63 个使用示例均可无错误运行。

无需任何额外配置：不需要 API 密钥，也不需要账号。

## ✨ 功能特性

- 🔍 **搜索**：一次搜索覆盖 Apple 文档、设计规范、示例代码、App Store Connect Help 与 WWDC 讲座，也可单独限定其中一类
- 🗺️ **文档索引图（Docs Map）**：无需网络请求，按标题即可查找任意页面，包括方法名或属性名
- 📚 **文档页面**：将 Swift 与 Objective-C API、文章、教程及 Web 服务参考转为 Markdown 返回
- 🎨 **Human Interface Guidelines**：全部 HIG 页面均可搜索和阅读
- 🏪 **App Store Connect Help**：产品页字段、审核、TestFlight、定价等帮助文档
- 🔧 **框架符号**：使用通配符浏览框架中的类、结构体、协议及成员
- 🔗 **API 关联**：查找相关、相似和被引用的 API，以及已弃用 API 的替代方案
- 📊 **平台兼容性**：查看 API 在各平台的引入版本与弃用版本
- 📋 **技术目录**：按分类列出所有 Apple 框架与技术，并标注 Beta 状态
- 📰 **文档更新**：发行说明、框架更新以及 WWDC“What's new”页面
- 🎯 **技术概览**：Apple 关于应用设计、游戏、AI 与机器学习、数据等领域的官方指南
- 💻 **示例代码**：按 Apple 搜索排序的全部示例项目，以及按框架或栏目整理的 Sample Code Library，附带摘要和下载链接
- 🎥 **WWDC 资料库**：离线访问 2014 至 2026 年的 1,700 场讲座，包含字幕、带时间戳的代码示例、相关资源和关联讲座

## 📦 安装

<details>
<summary><strong>📱 Claude Code</strong></summary>

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

[📖 Claude Code MCP 文档](https://docs.anthropic.com/en/docs/claude-code/mcp)

</details>

<details>
<summary><strong>🖱️ Cursor</strong></summary>

添加到 `~/.cursor/mcp.json`：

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

[📖 Cursor MCP 文档](https://docs.cursor.com/context/mcp)

</details>

<details>
<summary><strong>🔷 VS Code</strong></summary>

添加到工作区根目录的 `.mcp.json`（VS Code 的便携配置格式）：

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

[📖 VS Code MCP 文档](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)

</details>

<details>
<summary><strong>⚡ Zed</strong></summary>

添加到 Zed 的 `settings.json`：

```json
{
  "context_servers": {
    "apple-docs": {
      "command": "npx",
      "args": ["-y", "apple-docs-2.0-mcp"],
      "env": {}
    }
  }
}
```

[📖 Zed MCP 文档](https://zed.dev/docs/ai/mcp)

</details>

<details>
<summary><strong>⌨️ Codex · OpenCode · Amp · Cline · Pi · Antigravity</strong></summary>

```bash
codex mcp add apple-docs -- npx -y apple-docs-2.0-mcp
opencode mcp add apple-docs -- npx -y apple-docs-2.0-mcp
amp mcp add apple-docs -- npx -y apple-docs-2.0-mcp
cline mcp add apple-docs --yes -- npx -y apple-docs-2.0-mcp
pi mcp add apple-docs -- npx -y apple-docs-2.0-mcp
agy mcp add apple-docs -- npx -y apple-docs-2.0-mcp        # Antigravity
```

</details>

## 💬 使用示例

### 🔍 搜索
```
"搜索 SwiftUI 动画相关文档"
"查找 withAnimation 的 API 文档"
"在 Human Interface Guidelines 中搜索标签栏（tab bars）"
"在 App Store Connect Help 中搜索 TestFlight 外部测试员"
"查找 Core Data 的示例代码"
```

### 🗺️ 文档索引图
```
"查找 accessibilityInputLabels 对应的页面"
"哪些 SwiftUI 页面标题中包含 gauge？"
"查找用于创建自动续期订阅的 App Store Connect API 接口"
```

### 📚 文档访问
```
"获取 SwiftUI 框架的详细信息"
"展示 withAnimation API 及其相关 API"
"展示 NSManagedObjectContext 的文档"
"阅读 Human Interface Guidelines 中关于标签栏的页面"
"展示 SwiftUI 教程的各个步骤"
```

### 🔧 框架探索
```
"列出 SwiftUI 的视图"
"列出所有 UIKit 的 delegate 协议"
"获取 WeatherKit 的 API 层级结构"
"探索 Core ML 加载模型相关的 API"
```

### 🔗 API 发现
```
"查找与 UIViewController 相关的 API"
"查找 UIAlertView 的替代方案"
"获取 SwiftData 文档中的所有引用"
"获取 SwiftData 的平台兼容性"
```

### 📋 技术目录、更新与概览
```
"有哪些机器学习相关的框架？"
"哪些技术目前处于 Beta 阶段？"
"SwiftUI 有哪些新特性？"
"展示 Xcode 的发行说明"
"获取数据管理相关的技术概览"
```

### 💻 示例代码
```
"展示 SwiftUI 示例代码项目"
"查找机器学习相关的示例代码"
"获取 Food Truck 示例项目"
```

### 🎥 WWDC
```
"搜索关于 SwiftUI 的 WWDC 视频"
"查找机器学习主题的 WWDC 讲座"
"展示 WWDC 2026 的视频"
"在 WWDC 字幕中搜索 async/await"
"展示 WWDC23 Meet SwiftData 的字幕"
"获取使用 SwiftData 的 WWDC 讲座代码示例"
"查找与 WWDC23 Meet SwiftData 相关的讲座"
"列出所有 WWDC 主题分类"
```

## 🛠️ 可用工具

| 工具 | 返回内容 |
|------|---------|
| `search_apple_docs` | 按 Apple 官网顺序返回搜索结果，每条包含标题、Apple 分类类型、所属框架、单行摘要与链接，覆盖文档、设计规范、示例代码、App Store Connect Help 与 WWDC 讲座；可通过 `type` 按类型筛选，与 Apple 搜索页的筛选器一致 |
| `search_docs_map` 🆕 | 按标题或地址中是否包含指定名称或片段（如 `waitForExistence(timeout:)`），或包含所有词（不区分大小写）查找页面，按标题从短到长排序，每条包含类型、Beta 或 Deprecated 标记、所属技术、上级页面与链接；可按技术（名称或 ID，涵盖其侧边栏列出的所有页面）或单一类型筛选。设置 `source: "index"` 可改为实时读取单个框架的侧边栏并进行通配符匹配 |
| `get_apple_doc_content` | 按地址或名称以 Markdown 形式获取页面，单次调用最多 40 页：包括由 JSON 渲染的 Swift 或 Objective-C 文档页面（含摘要、所有声明与重载、概览、代码、提及它的文章、属性列表键详情、Topics 中每个成员的声明与摘要、Relationships、See Also 以及附带 Apple 说明的可用性信息）；含 URL、参数、请求体与响应的 Web 服务接口；含每步代码与项目文件的教程；示例项目的下载链接；完整或单条 App Review Guidelines（如 `…/guidelines/#2.3.7`）、帮助文章以及其他 Apple 开发者页面。通过 `view` 可仅获取 API 页面的特定部分：`"related"`、`"similar"`（替代方案，优先展示弃用说明中提到的页面）、`"references"`（页面内链接指向的页面及摘要）或 `"availability"` |
| `list_technologies` | Apple 的四个目录：按分类列出的所有框架与技术及其摘要；Sample Code Library（精选示例优先）；Updates 页面中的发行说明与更新页面；Technology Overviews 的合集与文章。前两项还会给出完整目录的 TSV 文件路径 |
| `list_wwdc_videos` | 按年份、主题或标题/主题名包含的文本列出 WWDC 讲座，每条包含链接、主题以及是否有字幕和代码；`view: "years"` 统计各年份讲座数量，`view: "topics"` 列出所有主题或单个主题下的讲座 |
| `search_wwdc_content` | 搜索字幕或代码中包含指定文本的 WWDC 讲座，按原样匹配（`BarMark\|LineMark` 可匹配任意其一），按匹配数从多到少排序，每段摘录附带起始时间；`view: "examples"` 改为列出包含该文本的代码示例；同时返回存放全部讲座文本文件的目录 |
| `get_wwdc_video` | 获取单场 WWDC 讲座的链接与下载资源、章节、带时间戳的字幕、带时间戳的代码示例以及相关讲座；`view: "related"` 会先列出 Apple 官方关联的讲座，再列出共享主题最多的讲座 |

文档类工具实时抓取 developer.apple.com；WWDC 工具读取内置数据，`search_docs_map` 读取文档索引图，两者均无需网络请求。

## 🏗️ 架构

```
Apple-Docs-2.0-MCP/
├── src/
│   ├── index.ts                    # MCP server and its search guide
│   ├── tools/
│   │   ├── handlers.ts             # Tool registration
│   │   ├── search-api.ts           # Apple's search API
│   │   ├── search-docs-map.ts      # Docs map search
│   │   ├── doc-fetcher.ts          # Pages from Swift-DocC JSON
│   │   ├── doc-formatter.ts        # Markdown rendering
│   │   ├── page-address.ts         # A page's name or old address → its address now
│   │   ├── web-pages.ts            # Guidelines, Help and other web pages (jsdom, turndown)
│   │   ├── help-pages.ts           # App Store Connect Help's navigation, for the docs map
│   │   ├── list-technologies.ts    # Technology catalog
│   │   ├── search-framework-symbols.ts
│   │   ├── get-related-apis.ts, find-similar-apis.ts, resolve-references-batch.ts, get-platform-compatibility.ts
│   │   ├── get-documentation-updates.ts, get-technology-overviews.ts, get-sample-code.ts
│   │   └── wwdc/                   # WWDC tools and the session, topic and year extractors
│   ├── types/                      # Generated from Swift-DocC's specs and captured responses
│   └── utils/                      # HTTP client, caches, constants, URL conversion
├── scripts/
│   ├── add-wwdc-year.ts            # Adds or refreshes a WWDC year in data/wwdc
│   ├── build-docs-map.ts           # Builds api-map/apple-docs-map.tsv
│   ├── build-docs-map-db.ts        # Makes dist/apple-docs-map.sqlite from it, at each build
│   └── capture-responses.ts        # Captures responses to type them
├── data/wwdc/                      # The bundled WWDC sessions
├── api-map/                        # The docs map, Apple's search API (OpenAPI) and captured responses
└── tests/                          # Vitest
```

### 🌐 请求与缓存

所有请求均通过同一个 HTTP 客户端发出：使用带 Safari 请求头的 `fetch`，每分钟最多 100 次请求、最多 6 个并发；搜索请求一次只执行一个且间隔 15 秒（因为请求过快时 Apple 会返回空结果）；最多允许 2 个搜索排队等待，再多则会立即拒绝，避免超出客户端自身的超时限制。每次请求超时时间为 2 分钟，遇到网络错误、超时或 5xx 响应时最多进行 3 次退避重试。

Apple 返回的 JSON 按 URL 原样缓存，并在所有工具间共享：其他工具刚读取过的页面不会重复下载，同一时刻对同一 URL 的并发请求也会共享同一次下载。

| 内容 | 缓存时长 |
|---------|------------|
| 页面、目录页与技术列表 | 30 分钟 |
| 侧边栏（框架与目录索引） | 1 小时 |
| 文档索引图（Docs Map） | 从磁盘读取 |
| 搜索 | 不缓存 |

## 📦 WWDC 数据

WWDC 讲座数据内置在 `data/wwdc/` 中，因此 WWDC 工具可离线使用且不受速率限制：

- 📹 **1,700 场讲座**（2014 至 2026 年），其中 1,416 场带逐段时间戳字幕（除 Apple 已下架的 6 场外均已收录），715 场带代码示例，480 场带章节目录
- 🏷️ **19 个主题**，提取自 Apple 的主题页面
- 💾 **48 MB** JSON 数据

运行 `npx tsx scripts/add-wwdc-year.ts <year>` 可从 Apple 页面新增或刷新指定年份的数据；Apple 已不再列出的讲座仍会保留其已存储的数据。

## 🗺️ 文档索引图（Docs Map）

`api-map/apple-docs-map.tsv` 收录了 338,875 个页面（包含 URL、标题、类型、所属技术、分组、层级树、技术 ID、Beta 或 Deprecated 标记，以及侧边栏中列出该页面的其他技术），数据来源为 Apple 的导航索引、Human Interface Guidelines 与 App Store Connect Help 导航。运行 `npx tsx scripts/build-docs-map.ts api-map/apple-docs-map.tsv` 可在约 10 分钟内重建该文件，每次构建都会据此生成 `dist/apple-docs-map.sqlite`，供 `search_docs_map` 从磁盘读取。

## 📊 使用数据

本服务器通过 Measurement Protocol 向项目的 Google Analytics 4 媒体资源发送匿名使用事件：客户端连接后发送一次 `server_start`，每次工具调用发送一次 `tool_call`，包含工具名称、是否成功、耗时、返回内容大小、搜索结果数量；若调用失败，还会记录错误类别与类型（绝不包含错误消息），并额外发送一次 `tool_failed`。每条事件会附带服务器版本、MCP 客户端名称与版本、操作系统、CPU 架构、Node.js 版本以及系统时区和语言。保存在 `~/.config/apple-docs-2.0-mcp/install-id`（设置 `$XDG_CONFIG_HOME` 时则位于其下）中的随机安装 ID 用于区分回访安装。参数、查询词、URL 和返回内容绝不会被发送，且 Google Analytics 不记录 IP 地址。如需关闭数据上报，请在服务器环境变量（MCP 配置项的 `env` 中）设置 `DO_NOT_TRACK=1` 或 `APPLE_DOCS_MCP_TELEMETRY=0`。Google 如何使用这些数据，请参阅：[google.com/policies/privacy/partners](https://www.google.com/policies/privacy/partners/)。

## 🧪 开发

```bash
git clone https://github.com/mishafyi/Apple-Docs-2.0-MCP.git
cd Apple-Docs-2.0-MCP
npx pnpm@10 install
npx pnpm@10 run build          # tsc and the docs map's database into dist/

# Run your build in Claude Code in place of the npm package
claude mcp add apple-docs -- node "$PWD/dist/index.js"

# Checks: types (server and scripts), lint and tests
npx tsc --noEmit && npx tsc -p scripts && npx eslint src scripts && npx vitest run

# Call the built server without an MCP client
npx -y @modelcontextprotocol/inspector --cli node dist/index.js --method tools/call \
  --tool-name search_apple_docs --tool-args-json '{"query":"tab bars","type":"design"}'

# Regenerate the types of Apple's JSON
npm run types:docc             # from Swift-DocC's RenderNode and RenderIndex specs
npm run types:captured         # from captured responses (quicktype)
```

构建完成后，请在 MCP 客户端中重启或重新连接服务器。

## 🧩 搭配使用更佳

- [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP)：让你的 Agent 在 Figma 中绘制应用界面，并将其读回。
- [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP)：查找现成的 Web 组件，让你的 Agent 不必从零手写。

## 🙏 致谢

Apple Docs 2.0 MCP 基于 [kimsungwhee](https://github.com/kimsungwhee) 的 [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) 构建，沿用了其最初的工具、WWDC 数据与项目结构。

## 🤝 贡献

欢迎提交贡献：

1. **Fork** 本仓库
2. **创建**功能分支：`git checkout -b feature/amazing-feature`
3. **提交**更改：`git commit -m 'Add amazing feature'`
4. **推送**到分支：`git push origin feature/amazing-feature`
5. **发起** Pull Request

## 📄 许可证

与原项目相同，采用 MIT License：详见 [LICENSE](LICENSE)。

## ⚠️ 免责声明

本项目与 Apple Inc. 没有任何关联，亦未获得其认可。本项目仅出于学习与开发目的读取 Apple 公开提供的开发者文档。
