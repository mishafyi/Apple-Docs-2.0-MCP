# Apple Docs 2.0

Your agent looks things up in Apple's own documentation instead of guessing: the API reference with full signatures and OS
versions, the Human Interface Guidelines, the App Review Guidelines, App Store Connect Help, sample code, and 1,700 WWDC sessions
from 2014 to 2026 with transcripts and code. It checks the Swift it wrote for outdated APIs and wrong icon names, which Xcode keeps
quiet about. It needs no API key and no Apple account.

The skill in this plugin tells your agent which search fits which need, and how to tell that Apple has nothing for it.

In Claude Code: `/plugin install apple-docs-2-0 --marketplace mishafyi/Apple-Docs-2.0-MCP`

In Codex: `codex plugin marketplace add mishafyi/Apple-Docs-2.0-MCP`, then `codex plugin add apple-docs-2-0@apple-docs-2-0-mcp`

## What it runs and sends

- It starts the MCP server [`apple-docs-2.0-mcp`](https://www.npmjs.com/package/apple-docs-2.0-mcp) from npm. Node.js 22.22, 24.15 or
  26 is needed.
- Searches and pages come from developer.apple.com; the docs map and the WWDC sessions are in the package.
- Anonymous usage events go to the project's Google Analytics: which tool ran, whether it worked and how long it took, with the
  versions of the server, your client and Node.js. Never what you asked or got. To turn them off, set `DO_NOT_TRACK=1`.

Every tool, the source and the license: https://github.com/mishafyi/Apple-Docs-2.0-MCP
