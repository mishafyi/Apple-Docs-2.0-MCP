<div align="center">

**English** · [日本語](README-ja.md) · [한국어](README-ko.md) · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### Your agent reads Apple's docs before writing Swift, then checks its code for outdated APIs.

[![npm](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<img src="https://raw.githubusercontent.com/mishafyi/Apple-Docs-2.0-MCP/main/assets/banner.png" alt="Asked whether its Swift is outdated, the agent finds five old APIs and an icon that doesn't exist, with Apple's replacements" width="1200" />

</div>

All of it is Apple's own: the API reference, sample code, the Human Interface Guidelines, the App Review Guidelines, App Store
Connect Help and 1,700 WWDC sessions. No API key or account.

## Quick start

```bash
npx add-mcp apple-docs-2.0-mcp --name apple-docs -g
```

It asks which of your coding agents to set up: Claude Code, Codex, Cursor or [25 others](https://github.com/neon-solutions/add-mcp#supported-agents). Then ask one of them:

```text
Check the Apple APIs in this plan: do they exist, since which iOS, are any deprecated?
Look up NavigationStack in Apple's docs, then show me the WWDC code that uses it.
Is anything in the Swift files you changed outdated? Fix what check_swift finds.
Does our paywall meet App Review guideline 3.1.2? Read the guideline first.
```

## What your agent can do

- **Read any page** by its address or just its name, up to 40 in a call: declarations, every member, code, availability
- **Check a plan or a diff**: which APIs exist, since which OS version, what's deprecated and what replaces it
- **Catch what Xcode keeps quiet about** in the Swift it wrote: outdated APIs with Apple's replacement, and icon names that show nothing
- **Search as on developer.apple.com**, all of it or only documentation, design guidelines, samples, Help or videos
- **Look up any of 338,875 pages by name**, offline: APIs, articles, samples, Info.plist keys, web-service endpoints
- **Pick an SF Symbol** by what it means, offline: 8,721 of them with the iOS that has each, older names and Apple's restrictions
- **Quote WWDC 2014–2026**, offline: transcripts of 1,416 sessions and code from 715, each with its time in the video

<details>
<summary><b>The eight tools</b></summary>

| Tool | What it does |
|---|---|
| `search_apple_docs` | Searches developer.apple.com. `type` keeps `documentation`, `design`, `sample`, `help` or `video` |
| `get_apple_doc_content` | Reads pages by address or name. `view` gives one part: `related`, `similar`, `references` or `availability` |
| `search_docs_map` | Finds pages by name or part of it, offline. `source: "index"` searches one framework's sidebar live, `"symbols"` SF Symbols |
| `check_swift` | Checks Swift files or folders for deprecated APIs and wrong or too new SF Symbols |
| `list_technologies` | Lists a catalog: `technologies`, `samples`, `updates` or `overviews` |
| `list_wwdc_videos` | Lists WWDC sessions by year, topic or title |
| `search_wwdc_content` | Searches transcripts and code. `BarMark\|LineMark` finds either |
| `get_wwdc_video` | Gives one session: chapters, transcript, code, downloads and related sessions |

Searches and pages come live from developer.apple.com; a page is kept for 30 minutes. The docs map, built on December 28,
2026, and the WWDC sessions ship with the package. Searches run one at a time, some five seconds each: six
can wait, and one more is refused with advice.

</details>

<details>
<summary><b>Set it up by hand</b></summary>

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

In Claude Code, run `claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp`. Any client with a configuration file takes this:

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

`npx skills add mishafyi/Apple-Docs-2.0-MCP` adds a skill with the tools' best use.

</details>

<details>
<summary><b>Development</b></summary>

```bash
git clone https://github.com/mishafyi/Apple-Docs-2.0-MCP.git && cd Apple-Docs-2.0-MCP
npx pnpm@10 install
npx pnpm@10 run build    # tsc and the docs map's database, into dist/
npx tsc --noEmit && npx eslint src scripts && npx vitest run
claude mcp add apple-docs -- node "$PWD/dist/index.js"    # your build in place of the npm package

npx tsx scripts/add-wwdc-year.ts <year>    # add or refresh a WWDC year
npx tsx scripts/build-docs-map.ts api-map/apple-docs-map.tsv    # rebuild the docs map, about 10 minutes
```

Issues and pull requests are welcome.

</details>

## Usage data

Anonymous events go to the project's Google Analytics: which tool ran, how it went, and the versions and system it ran on. Never what
you asked or what came back. `DO_NOT_TRACK=1` in the server's environment turns this off. [Everything an event holds](USAGE-DATA.md)

## Credits and license

Apple Docs 2.0 MCP is a fork of [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) by
[kimsungwhee](https://github.com/kimsungwhee), whose tools, WWDC data and structure it started from. It adds the docs map, pages
by name, the design and review guidelines, Help, WWDC26 and a search that works with Apple's current site.

[MIT](LICENSE). Not affiliated with Apple Inc.; it reads Apple's public pages.

**Works well with**: [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP), which lets your agent draw your app's screens in Figma, and [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP), which finds Swift packages and web components.
