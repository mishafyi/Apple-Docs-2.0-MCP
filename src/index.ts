#!/usr/bin/env node

import { readFileSync } from 'fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerTools } from './tools/handlers.js';
import { startTelemetry } from './utils/telemetry.js';

const PACKAGE = z.object({ name: z.string(), version: z.string() })
  .parse(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')));

/**
 * The server's instructions, which Claude Code adds to its system prompt cut at 2,048 characters: how to search with
 * these tools, from tests on real needs (README.md, "Finding things")
 */
const SEARCH_GUIDE = `Use these tools whenever code calls an Apple framework or Swift, a design follows Apple's guidelines, or an app goes to App Store review: before you write, fix or check it. They read Apple's current API docs, Human Interface Guidelines (HIG), App Review Guidelines, Help, sample code and WWDC sessions.

1. An API you can name: get_apple_doc_content with its name ("ImageRenderer"). A plan or a diff: one call with the list of its APIs and view "availability" gives each one's declaration, versions and deprecation. Part of a name: search_docs_map.
2. A need you can describe, before hand-rolling it: search_apple_docs, type "documentation", with the UI framework's name ("SwiftUI haptic feedback"; without it, older UIKit and Foundation APIs lead). Confirm the family with search_docs_map, source "index" (\`*feedback*\`).
3. Code: search_wwdc_content, view "examples", with a type the code contains (\`@Generable\`, or \`BarMark|LineMark\` for either), then get_wwdc_video (includeTranscript: false). Projects: search_apple_docs, type "sample".
4. Bugs: search the API's name with what it should do ("SwiftData CloudKit sync requirements"), then read the first member or article: its Important notes hold the rules. Deprecated: view "similar" leads with the replacement.
5. Design: type "design" with the HIG's own noun ("progress indicators"). One review guideline: "/app-store/review/guidelines/#2.3.7". An icon: search_docs_map, source "symbols".
6. Before you finish: check_swift on the Swift files you changed.

Not found:
- 0 results: describe the behavior in Apple's words. One fuzzy hit for a guessed name: follow it ("ProgressRing" leads to ProgressView).
- Not in Apple's frameworks: the word matches only another framework's term ("confetti" is an AVFoundation camera reaction), the index wildcard finds nothing, and Xcode's DocumentationSearch returns only generic matches.
- An existing API comes first under its exact name. Result counts mean nothing: searches fill up to 50 slots.`;

const server = new McpServer(PACKAGE, { instructions: SEARCH_GUIDE });
const { trackTool, started, watch } = startTelemetry({
  version: PACKAGE.version,
  client: () => server.server.getClientVersion(),
  env: process.env,
  configDir: path.join(process.env.XDG_CONFIG_HOME ?? path.join(homedir(), '.config'), PACKAGE.name),
});
registerTools(server, trackTool);
server.server.oninitialized = started;
await server.connect(watch(new StdioServerTransport()));
