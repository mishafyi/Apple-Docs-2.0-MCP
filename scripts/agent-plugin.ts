// Writes what the plugin stores of coding agents read: agent-plugin/ (Claude, Codex, Grok Build, Antigravity), and at the root
// .claude-plugin/marketplace.json (Claude Code) and gemini-extension.json (Gemini CLI), the version and the description into server.json (MCP Registry). `npm version` runs it; after a change to the skill, the logo or the lines below: node scripts/agent-plugin.ts
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

const NAME = 'apple-docs-2-0';
// Antigravity puts both names before each tool's, 64 characters in all
const SERVER = 'docs';
const PROMPTS = [
  'Check every Apple API in this file: does it exist, and since which iOS version?',
  "How do I add haptic feedback in SwiftUI? Show Apple's own code",
  "What do Apple's guidelines say about a paywall before the first use?",
];
/** What a plugin's page says under its name */
const DETAILS = "Your agent looks things up in Apple's own documentation instead of guessing: the API reference, sample code, the design and "
  + 'review guidelines, App Store Connect Help and 1,700 WWDC sessions. Then it checks the Swift it wrote for outdated APIs and wrong '
  + 'icon names. No API key and no Apple account.';
const REPOSITORY = 'https://github.com/mishafyi/Apple-Docs-2.0-MCP';

const { name: npmPackage, version, description, license, keywords } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
  name: string; version: string; description: string; license: string; keywords: string[];
};
const about = {
  name: NAME, displayName: 'Apple Docs 2.0', version, description, author: { name: 'MishaFYI', url: 'https://github.com/mishafyi' },
  homepage: REPOSITORY, repository: REPOSITORY, license, keywords,
};
const { displayName, ...identity } = about;
const registered = JSON.parse(readFileSync(join(ROOT, 'server.json'), 'utf8')) as { packages: object[] };
const server = (spec: string): object => ({ mcpServers: { [SERVER]: { command: 'npx', args: ['-y', spec] } } });

/** Each file it writes, with its content */
export const FILES: Readonly<Record<string, object>> = {
  // For `/plugin install apple-docs-2-0 --marketplace mishafyi/Apple-Docs-2.0-MCP` in Claude Code
  '.claude-plugin/marketplace.json': {
    name: 'apple-docs-2-0-mcp', owner: { name: 'MishaFYI' }, description, plugins: [{ name: NAME, source: './agent-plugin', description }],
  },
  'agent-plugin/.claude-plugin/plugin.json': { ...about, mcpServers: './mcp_config.json' },
  'agent-plugin/.antigravity-plugin/plugin.json': {
    $schema: 'https://antigravity.google/schemas/v1/plugin.json', ...about, logo: 'assets/logo.png', suggestedPrompts: PROMPTS,
  },
  // Antigravity's name for it, which Claude's and Grok's manifest above points to. Claude's directory takes only an exact version
  'agent-plugin/mcp_config.json': server(`${npmPackage}@${version}`),
  // Not the root plugin.json OpenAI prefers for new plugins: beside Antigravity's own manifest, its strict check refuses one
  'agent-plugin/.codex-plugin/plugin.json': {
    ...identity, skills: './skills/', mcpServers: './mcp_config.json',
    interface: {
      displayName, shortDescription: "Apple's docs for your agent", longDescription: DETAILS,
      developerName: identity.author.name, category: 'Developer Tools', capabilities: ['Read'],
      websiteURL: REPOSITORY, supportURL: `${REPOSITORY}/issues`,
      privacyPolicyURL: `${REPOSITORY}/blob/main/USAGE-DATA.md`, termsOfServiceURL: `${REPOSITORY}/blob/main/LICENSE`,
      defaultPrompt: PROMPTS, composerIcon: './assets/logo.png', logo: './assets/logo.png', screenshots: ['./assets/banner.png'],
    },
  },
  'gemini-extension.json': { name: NAME, version, description, ...server(npmPackage) },
  'server.json': { ...registered, version, description, packages: registered.packages.map((entry) => ({ ...entry, version })) },
};

/** What it copies as it is, from and to */
export const COPIES: Readonly<Record<string, string>> = {
  LICENSE: 'agent-plugin/LICENSE', 'SECURITY.md': 'agent-plugin/SECURITY.md', 'assets/logo.png': 'agent-plugin/assets/logo.png',
  'assets/banner.png': 'agent-plugin/assets/banner.png', skills: 'agent-plugin/skills',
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
