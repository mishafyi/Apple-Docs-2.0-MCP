<div align="center">

**English** · [日本語](README-ja.md) · [한국어](README-ko.md) · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### One MCP for Apple's developer documentation, design guidelines and WWDC sessions.

**Building your next iOS app with an agent? Let it read Apple's own docs first: fewer rewrites, fewer interruptions.**

[![npm version](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![MCP tools](https://img.shields.io/badge/MCP-7_tools-5c4ee5?style=flat-square)](#️-available-tools)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-0d1117?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.mishafyi/apple-docs-2.0-mcp)
[![skills.sh](https://skills.sh/b/mishafyi/apple-docs-2.0-mcp?style=flat-square)](https://skills.sh/mishafyi/apple-docs-2.0-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-0d1117?style=flat-square)](https://glama.ai/mcp/servers/mishafyi/Apple-Docs-2.0-MCP)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

[Quick Start](#-quick-start) · [What's New](#-whats-new-in-20) · [Installation](#-installation) · [Usage](#-usage-examples) · [Tools](#️-available-tools) · [Architecture](#️-architecture) · [Development](#-development)

<code>npx -y apple-docs-2.0-mcp</code>

<br />

<img src="https://cdn.jsdelivr.net/gh/mishafyi/Apple-Docs-2.0-MCP@main/assets/banner.png" alt="Apple Docs 2.0 MCP: doc search optimized for agents, a complete index of 338,875 pages, and Sample Code with WWDC included" width="1200" />

</div>

---

Apple Developer Documentation for AI assistants, through the Model Context Protocol: API reference, articles, sample
code, tutorials, the Human Interface Guidelines, App Store Connect Help, the web-service APIs (App Store Connect API, App
Store Server API and others) and 1,700 WWDC sessions with their transcripts and code, in Claude, Cursor, VS Code or any
MCP client.

Apple Docs 2.0 MCP is a fork of [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) by
[kimsungwhee](https://github.com/kimsungwhee), improved with additions, fixes and a new tool.

## 🚀 Quick Start

### Claude Desktop (Recommended)

Add this to your Claude Desktop configuration:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`  
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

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

> **Note**: If you encounter issues with an old version being used, add `@latest` to force the latest version:
> ```json
> "args": ["-y", "apple-docs-2.0-mcp@latest"]
> ```

Restart Claude Desktop and start asking about Apple APIs!

### Claude Code

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

### Cursor · VS Code

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

### Ask your agent

```text
Check every Apple API in this plan against the docs: does it exist, since which iOS version, is it deprecated?
```

```text
Look up NavigationStack in Apple's docs, then show me the WWDC code that uses it.
```

```text
Does our paywall meet App Review guideline 3.1.2? Read the guideline first.
```

## 🆕 What's New in 2.0

Apple Docs 2.0 MCP keeps everything Apple Docs MCP 1.0.26 does and fixes what stopped working or came back incomplete,
so your assistant answers from Apple's own documentation instead of guessing.

### 🔍 Search that returns results

`search_apple_docs` is fixed: it now uses the same search service Apple's website uses, so your assistant gets the
results you would see on developer.apple.com: API reference, articles, sample code, design guidelines, App Store Connect
Help and WWDC videos. In the original, searches come back empty since Apple changed its search page.

Ask about an API, a design guideline or an App Store process, and the assistant searches first, then reads the pages
it finds.

### 🗺️ Look up any page by name

A new tool, `search_docs_map`, finds any of 338,875 pages by name, or part of one, offline:

- API symbols: types, methods, properties, enum cases, macros
- articles and sample code
- Info.plist and entitlement keys
- web-service endpoints, such as the App Store Connect API's
- Human Interface Guidelines and App Store Connect Help pages

Use it when you already know a name, from code or an error message, to open its page directly.

### 📄 Complete documentation pages

Pages come through whole, as on Apple's site: every method and property with its full signature
(`var view: UIView!`, not just `view`), what a type inherits from and conforms to, related APIs, and the OS versions
that support it. 2.0 also reads the Human Interface Guidelines, tutorials, App Store Connect Help, and App Store
Connect API endpoints with their parameters and responses.

Ask about any API, guideline or App Store Connect topic, and the assistant reads the full page before it answers or
writes code.

### 🎥 WWDC 2014–2026, with code

1,700 sessions are built in, WWDC26 included, and work offline: transcripts for 1,416 of them, each paragraph with the
time it starts, chapters for 480, and code samples for 715, each sample with the time it appears in the video. Sessions are filed under the same topics as on Apple's
website.

Ask how a new API works, and the assistant can quote the WWDC session that introduced it, with its code.

### 📋 Complete framework lists

The original's technology list stopped after 200 entries, so whole categories (Graphics and Games, Media, System, Web)
never appeared, and its symbol search mixed in headings with broken links. 2.0 lists everything, marks frameworks in
beta, and finds frameworks by subject: "Machine learning" returns Core ML, Create ML, Foundation Models, Vision and
more.

Ask which frameworks fit a task, such as machine learning or audio, and the assistant compares the full list.

### 🛠️ Built to keep working

Up-to-date dependencies, requests that look like a normal browser's and wait their turn (Apple returns empty searches
when they come too fast), automatic retries when a request fails, and 207 automated tests. All 63 usage examples in
the original's README run without errors.

Nothing to set up: no API key or account.

## ✨ Features

- 🔍 **Search**: Apple's documentation, design guidelines, sample code, App Store Connect Help and WWDC sessions in one
  search, or one of them alone
- 🗺️ **Docs map**: find any page by its title, even a method or property name, without a network request
- 📚 **Documentation pages**: Swift and Objective-C APIs, articles, tutorials and web-service references as Markdown
- 🎨 **Human Interface Guidelines**: every HIG page, searchable and readable
- 🏪 **App Store Connect Help**: product page fields, review, TestFlight, pricing
- 🔧 **Framework symbols**: browse a framework's classes, structs, protocols and members by wildcard
- 🔗 **API relationships**: related, similar and referenced APIs, and replacements for deprecated ones
- 📊 **Platform compatibility**: the version that introduced and deprecated an API on each platform
- 📋 **Technology catalog**: every Apple framework and technology by category, beta ones marked
- 📰 **Documentation updates**: release notes, framework updates and WWDC "What's new" pages
- 🎯 **Technology overviews**: Apple's guides to app design, games, AI and machine learning, data and more
- 💻 **Sample code**: every sample project, ranked by Apple's search, and the Sample Code Library by framework or
  section, with summaries and Download links
- 🎥 **WWDC library**: 1,700 sessions from 2014 to 2026 with transcripts, timed code examples, resources and related
  sessions, offline

## 📦 Installation

<details>
<summary><strong>📱 Claude Code</strong></summary>

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

[📖 Claude Code MCP docs](https://docs.anthropic.com/en/docs/claude-code/mcp)

</details>

<details>
<summary><strong>🖱️ Cursor</strong></summary>

Add to `~/.cursor/mcp.json`:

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

[📖 Cursor MCP docs](https://docs.cursor.com/context/mcp)

</details>

<details>
<summary><strong>🔷 VS Code</strong></summary>

Add to `.mcp.json` at the root of your workspace, VS Code's portable format:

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

[📖 VS Code MCP docs](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)

</details>

<details>
<summary><strong>⚡ Zed</strong></summary>

Add to your Zed `settings.json`:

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

[📖 Zed MCP docs](https://zed.dev/docs/ai/mcp)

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

## 💬 Usage Examples

### 🔍 Search
```
"Search for SwiftUI animations"
"Find withAnimation API documentation"
"Search the Human Interface Guidelines for tab bars"
"Search App Store Connect Help for TestFlight external testers"
"Find sample code for Core Data"
```

### 🗺️ Docs Map
```
"Find the page for accessibilityInputLabels"
"Which SwiftUI pages have gauge in their title?"
"Find the App Store Connect API endpoint to create an auto-renewable subscription"
```

### 📚 Documentation Access
```
"Get detailed information about the SwiftUI framework"
"Show me withAnimation API with related APIs"
"Show me NSManagedObjectContext documentation"
"Read the Human Interface Guidelines page on tab bars"
"Show the steps of the SwiftUI tutorial"
```

### 🔧 Framework Exploration
```
"Show me SwiftUI views"
"List all UIKit delegate protocols"
"Get WeatherKit API hierarchy"
"Explore Core ML model loading APIs"
```

### 🔗 API Discovery
```
"Find APIs related to UIViewController"
"Discover alternatives to UIAlertView"
"Get all references from SwiftData documentation"
"Get platform compatibility for SwiftData"
```

### 📋 Technologies, Updates and Overviews
```
"What machine learning frameworks are available?"
"Which technologies are in beta?"
"What's new in SwiftUI?"
"Show me release notes for Xcode"
"Get data management technology overviews"
```

### 💻 Sample Code
```
"Show SwiftUI sample code projects"
"Find sample code for machine learning"
"Get the Food Truck sample"
```

### 🎥 WWDC
```
"Search WWDC videos about SwiftUI"
"Find WWDC sessions on machine learning"
"Show me WWDC 2026 videos"
"Search WWDC transcripts for async/await"
"Show me the transcript for WWDC23 Meet SwiftData"
"Get code examples from WWDC sessions that use SwiftData"
"Find sessions related to WWDC23 Meet SwiftData"
"List all WWDC topics"
```

## 🛠️ Available Tools

| Tool | Returns |
|------|---------|
| `search_apple_docs` | Apple's search results in Apple's order, each with its title, Apple's kind, framework, one-line summary and link: documentation, design guidelines, sample code, App Store Connect Help and WWDC sessions; `type` searches one of them, as Apple's search page filters |
| `search_docs_map` 🆕 | The pages with that name or part of it in their title or address (`waitForExistence(timeout:)`), or with all of its words, in any case, shortest titles first, each with its kind, Beta or Deprecated mark, technology, the page it sits under and link; optionally within technologies (by name or ID, every page their sidebars list) or of one kind. `source: "index"` reads one framework's sidebar live instead and matches a wildcard |
| `get_apple_doc_content` | Pages as Markdown, by address or name, up to 40 in a call: a documentation page, rendered from its JSON, in Swift or Objective-C, with its summary, every declaration with its overloads, overview, code, the articles that mention it, a property list key's details, Topics with each member's declaration and summary, Relationships, See Also and availability with Apple's notes; a web-service endpoint with its URL, parameters, body and responses; a tutorial with each step's code and its project files; a sample's Download; the App Review Guidelines, whole or one of them (`…/guidelines/#2.3.7`), Help articles and Apple's other developer pages. `view` gives one part of an API's page: `"related"`, `"similar"` (what to use instead, led by the pages its deprecation note names), `"references"` (the pages it links to, with summaries) or `"availability"` |
| `list_technologies` | Four of Apple's catalogs: every framework and technology with its summary, by category; the Sample Code Library, featured samples first; the Updates page's release notes and updates pages; the Technology Overviews' collections and articles. The first two name a TSV of the whole catalog |
| `list_wwdc_videos` | The WWDC sessions of a year or topic, or with the text in their title or topic names, each with its link, topics and whether it has a transcript and code; `view: "years"` counts each year's sessions, `view: "topics"` lists the topics or one topic's sessions |
| `search_wwdc_content` | The WWDC sessions whose transcripts or code contain the text, as typed (`BarMark\|LineMark` finds either), most matches first, each passage with the time it starts; `view: "examples"` lists the code examples that contain the text instead; names a folder of every session as text |
| `get_wwdc_video` | One WWDC session with its links and downloads, chapters, timed transcript, timed code examples and related sessions; `view: "related"` lists the sessions Apple relates to it, then those that share the most of its topics |

The documentation tools fetch developer.apple.com; the WWDC tools read the bundled data and `search_docs_map` reads the
docs map, both without a network request.

## 🏗️ Architecture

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

### 🌐 Requests and Caching

Every request goes through one HTTP client: `fetch` with a Safari's headers, at most 100 requests a minute and six at once, and
searches one at a time, 15 seconds apart, as Apple answers quicker ones with no results; two can wait, and one more is
refused at once, before the client's own time limit passes. Each attempt has a 2-minute
timeout, with up to 3 retries and backoff on network errors, timeouts and 5xx answers.

Apple's JSON is cached as Apple sends it, by URL, and shared by every tool: a page another tool just read isn't
downloaded again, and requests for one URL at the same moment share one download.

| Content | Cached for |
|---------|------------|
| Pages, catalog pages and the technologies list | 30 minutes |
| Sidebars (framework and catalog indexes) | 1 hour |
| The docs map | read from disk |
| Searches | not cached |

## 📦 WWDC Data

The WWDC sessions are bundled in `data/wwdc/`, so the WWDC tools work offline and without rate limits:

- 📹 **1,700 sessions** from 2014 to 2026, 1,416 with transcripts, each paragraph timed (all but 6 Apple no longer
  lists), 715 with code examples, 480 with chapters
- 🏷️ **19 topics**, taken from Apple's topic pages
- 💾 **48 MB** of JSON

`npx tsx scripts/add-wwdc-year.ts <year>` adds a year, or refreshes it, from Apple's pages; a session Apple no longer
lists keeps its stored data.

## 🗺️ Docs Map

`api-map/apple-docs-map.tsv` lists 338,875 pages (URL, title, kind, technology, group, tree, the technology's ID, Beta
or Deprecated marks, and the other technologies whose sidebars list the page) from Apple's navigator indexes, the Human
Interface Guidelines and App Store Connect Help's navigation.
`npx tsx scripts/build-docs-map.ts api-map/apple-docs-map.tsv` rebuilds it in about 10 minutes, and each build makes
`dist/apple-docs-map.sqlite` from it, which `search_docs_map` reads from disk.

## 📊 Usage data

The server sends anonymous usage events to the project's Google Analytics 4 property over the Measurement Protocol:
`server_start` once a client has connected, and `tool_call` for each call, with the tool's name, whether it succeeded,
how long it took, the answer's size, how many results a search found and, for a failure, the error's class and kind
(never its message); a failed call is sent a second time as `tool_failed`. Each event carries the server's version, the
MCP client's name and version, the OS, the CPU architecture, the Node.js version, and the system's time zone and
language. A random install ID, kept in `~/.config/apple-docs-2.0-mcp/install-id` (under `$XDG_CONFIG_HOME` when it's set), tells returning
installs apart. Arguments, queries, URLs and answers are never sent, and Google Analytics doesn't log IP addresses. To
turn the events off, set `DO_NOT_TRACK=1` or `APPLE_DOCS_MCP_TELEMETRY=0` in the server's environment (the `env` of its
MCP config entry). How Google uses this data:
[google.com/policies/privacy/partners](https://www.google.com/policies/privacy/partners/).

## 🧪 Development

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

After a build, restart or reconnect the server in your MCP client.

## 🧩 Works well with

- [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP): lets your agent draw your app's screens in Figma, and read them back.
- [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP): finds ready-made web components, so your agent doesn't write its own.

## 🙏 Credits

Apple Docs 2.0 MCP builds on [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) by
[kimsungwhee](https://github.com/kimsungwhee), whose tools, WWDC data and structure it started from.

## 🤝 Contributing

Contributions are welcome:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

## 📄 License

MIT License, as the original project: see [LICENSE](LICENSE).

## ⚠️ Disclaimer

This project is not affiliated with or endorsed by Apple Inc. It reads Apple's publicly available developer
documentation for educational and development purposes.
