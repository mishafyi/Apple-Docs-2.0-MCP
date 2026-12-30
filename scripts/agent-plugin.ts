// Writes what the plugin stores of coding agents read: agent-plugin/ (Claude, Grok Build, Antigravity), and at the root
// .claude-plugin/marketplace.json (Claude Code) and gemini-extension.json (Gemini CLI), and the version into server.json (MCP Registry). `npm version` runs it; after a change to the skill, the logo or the lines below: node scripts/agent-plugin.ts
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

const NAME = 'apple-docs-2-0';
// Antigravity puts both names before each tool's, 64 characters in all
const SERVER = 'docs';
const DESCRIPTION = "Apple's developer documentation, Human Interface Guidelines, App Review Guidelines and 1,700 WWDC sessions with their code, so your agent looks an API up first.";
const PROMPTS = [
  'Check every Apple API in this file: does it exist, and since which iOS version?',
  "How do I add haptic feedback in SwiftUI? Show Apple's own code",
  "What do Apple's guidelines say about a paywall before the first use?",
];
const REPOSITORY = 'https://github.com/mishafyi/Apple-Docs-2.0-MCP';

const { name: npmPackage, version, license, keywords } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
  name: string; version: string; license: string; keywords: string[];
};
const about = {
  name: NAME, displayName: 'Apple Docs 2.0', version, description: DESCRIPTION, author: { name: 'MishaFYI', url: 'https://github.com/mishafyi' },
  homepage: REPOSITORY, repository: REPOSITORY, license, keywords,
};
const registered = JSON.parse(readFileSync(join(ROOT, 'server.json'), 'utf8')) as { packages: object[] };
const server = (spec: string): object => ({ mcpServers: { [SERVER]: { command: 'npx', args: ['-y', spec] } } });

/** Each file it writes, with its content */
export const FILES: Readonly<Record<string, object>> = {
  // For `/plugin install apple-docs-2-0 --marketplace mishafyi/Apple-Docs-2.0-MCP` in Claude Code
  '.claude-plugin/marketplace.json': {
    name: 'apple-docs-2-0-mcp', owner: { name: 'MishaFYI' }, description: DESCRIPTION, plugins: [{ name: NAME, source: './agent-plugin', description: DESCRIPTION }],
  },
  'agent-plugin/.claude-plugin/plugin.json': { ...about, mcpServers: './mcp_config.json' },
  'agent-plugin/.antigravity-plugin/plugin.json': {
    $schema: 'https://antigravity.google/schemas/v1/plugin.json', ...about, logo: 'assets/logo.png', suggestedPrompts: PROMPTS,
  },
  // Antigravity's name for it, which Claude's and Grok's manifest above points to. Claude's directory takes only an exact version
  'agent-plugin/mcp_config.json': server(`${npmPackage}@${version}`),
  'gemini-extension.json': { name: NAME, version, description: DESCRIPTION, ...server(npmPackage) },
  'server.json': { ...registered, version, packages: registered.packages.map((entry) => ({ ...entry, version })) },
};

/** What it copies as it is, from and to */
export const COPIES: Readonly<Record<string, string>> = {
  LICENSE: 'agent-plugin/LICENSE', 'assets/logo.png': 'agent-plugin/assets/logo.png', skills: 'agent-plugin/skills',
};

/** A file's content as it is written */
export const written = (content: object): string => `${JSON.stringify(content, null, 2)}\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [file, content] of Object.entries(FILES)) {
    mkdirSync(dirname(join(ROOT, file)), { recursive: true });
    writeFileSync(join(ROOT, file), written(content));
  }
  for (const [from, to] of Object.entries(COPIES)) {
    cpSync(join(ROOT, from), join(ROOT, to), { recursive: true });
  }
}
