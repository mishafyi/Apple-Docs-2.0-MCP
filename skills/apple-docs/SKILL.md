---
name: apple-docs
description: Look up Apple's developer documentation, Human Interface Guidelines, App Store Connect Help, sample code and WWDC sessions with the Apple Docs 2.0 MCP server. Use it before writing or fixing Swift or any code that calls an Apple framework, and for Apple design and App Store questions.
---

# Apple Docs

Answer from Apple's own documentation instead of memory, with the Apple Docs 2.0 MCP server (`apple-docs`): API
reference with full signatures and OS availability, articles and tutorials, the Human Interface Guidelines, App Store
Connect Help, sample code, and 1,700 WWDC sessions (2014–2026) with transcripts and code.

## Connect

Installing this skill adds instructions only; it doesn't register the server. If the apple-docs tools aren't
available, add the server to your agent and restart it. In Claude Code:

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

Other clients take the same command in their MCP settings: `"command": "npx", "args": ["-y", "apple-docs-2.0-mcp"]`.
No API key or account is needed.

## Use

[recipe.md](recipe.md) has the steps for each need: an API you can name, one you can only describe, a plan to check, a
bug, a deprecation, design guidance, tests, localization, App Store Connect, code to copy, and how to tell that Apple
has nothing for it. Read it before the first search of a session. The server sends a short form of it when it connects.
