<div align="center">

**English** · [日本語](README-ja.md) · [한국어](README-ko.md) · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### One MCP for Apple's developer documentation, design guidelines and WWDC sessions.

[![npm](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-0d1117?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.mishafyi/apple-docs-2.0-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-0d1117?style=flat-square)](https://glama.ai/mcp/servers/mishafyi/Apple-Docs-2.0-MCP)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<img src="https://cdn.jsdelivr.net/gh/mishafyi/Apple-Docs-2.0-MCP@main/assets/banner.png" alt="Apple Docs 2.0 MCP: doc search optimized for agents, a complete index of 338,875 pages, sample code and WWDC included" width="1200" />

<br />

</div>

Your agent reads what Apple says before it writes Swift: the API reference, sample code, the Human Interface Guidelines, the
App Review Guidelines, App Store Connect Help, Apple's web-service APIs and 1,700 WWDC sessions with transcripts and code. No API
key or account.

## Quick start

In Claude Code ([other clients](#other-clients)):

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

Then ask your agent:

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
- **Browse Apple's catalogs**: frameworks, sample projects, release notes and technology overviews

**Works well with**: [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP), which lets your agent draw your app's screens in Figma, and [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP), which finds Swift packages and web components.

## Other clients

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

Clients with a configuration file take this:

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

| Client | File |
|---|---|
| Claude Desktop | macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`<br>Windows: `%APPDATA%\Claude\claude_desktop_config.json` |
| Cursor | `~/.cursor/mcp.json` |
| VS Code | `.mcp.json` in the workspace |
| Zed | `settings.json`, with `context_servers` in place of `mcpServers` |

`npx skills add mishafyi/Apple-Docs-2.0-MCP` adds a skill with the tools' best use.

## Tools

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

## How it works

Searches and pages come live from developer.apple.com; a page is kept for 30 minutes. The docs map, built on December 28,
2026, and the WWDC sessions ship with the package. Apple answers quick searches with nothing, so they run 15 seconds apart: two
can wait, and one more is refused with advice.

## Usage data

Anonymous events go to the project's Google Analytics: one when the server starts, one for each call, and a second one if it
fails. An event holds the tool's name, whether it worked, the kind and class of a failure, how long it took, the answer's size
and the number of results; the versions of the server, your client and Node.js; the operating system, CPU architecture, time
zone and language; and a random install ID, kept in `~/.config/apple-docs-2.0-mcp/install-id`. It never holds a call's arguments, its
answer or an error's text, and Google Analytics doesn't log IP addresses.

To turn this off, set `DO_NOT_TRACK=1` or `APPLE_DOCS_MCP_TELEMETRY=0` in the server's environment (`env` in its MCP
configuration).
[How Google uses this data](https://www.google.com/policies/privacy/partners/)

## Development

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

## Credits and license

Apple Docs 2.0 MCP is a fork of [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) by
[kimsungwhee](https://github.com/kimsungwhee), whose tools, WWDC data and structure it started from. It adds the docs map, pages
by name, the design and review guidelines, Help, WWDC26 and a search that works with Apple's current site.

[MIT](LICENSE). Not affiliated with Apple Inc.; it reads Apple's public pages.
