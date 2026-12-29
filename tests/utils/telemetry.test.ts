import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { HttpStatusError, RequestFailedError } from '../../src/utils/http-client.js';
import { RESULTS, startTelemetry } from '../../src/utils/telemetry.js';

const client = (): { name: string; version: string } => ({ name: 'test-client', version: '1.2.3' });

interface SentEvent {
  name: string;
  params: Record<string, unknown>;
}

/** The bodies the stubbed fetch received, in order */
function bodies(): Array<{ client_id: string; events: SentEvent[] }> {
  return vi.mocked(fetch).mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
}

const events = (): SentEvent[] => bodies().flatMap((body) => body.events);

let configDir: string;
beforeEach(async () => {
  configDir = await mkdtemp(path.join(tmpdir(), 'usage-events-'));
  vi.mocked(fetch).mockReset().mockImplementation(() => Promise.resolve(new Response(null, { status: 204 })));
});
afterEach(() => rm(configDir, { recursive: true }));

const start = (env: NodeJS.ProcessEnv): ReturnType<typeof startTelemetry> =>
  startTelemetry({ version: '9.9.9', client, env, configDir });

describe('usage events', () => {
  it('sends nothing and leaves handlers as they are with DO_NOT_TRACK=1 or APPLE_DOCS_MCP_TELEMETRY=0', async () => {
    const handler = async (): Promise<{ content: [] }> => ({ content: [] });
    expect(start({ DO_NOT_TRACK: '1' }).trackTool('search_apple_docs', handler)).toBe(handler);
    expect(start({ APPLE_DOCS_MCP_TELEMETRY: '0' }).trackTool('search_apple_docs', handler)).toBe(handler);
    const [transport] = InMemoryTransport.createLinkedPair();
    expect(start({ DO_NOT_TRACK: '1' }).watch(transport)).toBe(transport);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(fetch).not.toHaveBeenCalled();
  });

  it('sends server_start with first_run 1, then 0 with the same stored install ID', async () => {
    start({}).started();
    await vi.waitFor(() => expect(events()).toHaveLength(1));
    start({}).started();
    await vi.waitFor(() => expect(events()).toHaveLength(2));

    const stored = (await readFile(path.join(configDir, 'install-id'), 'utf8')).trim();
    expect(bodies().map((body) => body.client_id)).toEqual([stored, stored]);
    expect(events().map((event) => [event.name, event.params.first_run])).toEqual([['server_start', 1], ['server_start', 0]]);
    expect(events()[0]?.params).toMatchObject({
      version: '9.9.9', os: process.platform, arch: process.arch, node: process.versions.node,
    });
    expect(vi.mocked(fetch).mock.calls[0]?.[0]).toContain('measurement_id=G-77J3Y1PNXL');
  });

  it('counts a call by tool, success, duration, result size and client, never its arguments or result', async () => {
    const tracked = start({}).trackTool('search_apple_docs', async ({ query }: { query: string }) =>
      ({ content: [{ type: 'text' as const, text: `pages for ${query}` }] }));
    expect(await tracked({ query: 'secret-query' })).toEqual({ content: [{ type: 'text', text: 'pages for secret-query' }] });

    await vi.waitFor(() => expect(events()).toHaveLength(1));
    const call = events().find((event) => event.name === 'tool_call');
    expect(call?.params).toMatchObject({
      tool: 'search_apple_docs', ok: 1, result_kb: 1, client: 'test-client', client_version: '1.2.3', version: '9.9.9',
    });
    expect(call?.params.duration_ms).toEqual(expect.any(Number));
    expect(call?.params).not.toHaveProperty('error_kind');
    expect(JSON.stringify(vi.mocked(fetch).mock.calls)).not.toContain('secret-query');
  });

  it('counts a call made through the SDK, with the name and version the client gave', async () => {
    const server = new McpServer({ name: 'apple-docs-mcp', version: 'test' });
    const { trackTool } = startTelemetry({ version: '9.9.9', client: () => server.server.getClientVersion(), env: {}, configDir });
    server.registerTool('search_docs_map', { inputSchema: { query: z.string() } }, trackTool('search_docs_map',
      async ({ query }) => ({ content: [{ type: 'text', text: `pages named ${query}` }] })));
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    const sdkClient = new Client({ name: 'claude-code', version: '3.1.0' });
    await Promise.all([server.connect(serverSide), sdkClient.connect(clientSide)]);

    const result = await sdkClient.callTool({ name: 'search_docs_map', arguments: { query: 'NavigationStack' } });
    expect(result.content).toEqual([{ type: 'text', text: 'pages named NavigationStack' }]);
    await vi.waitFor(() => expect(events().some((event) => event.name === 'tool_call')).toBe(true));
    expect(events().find((event) => event.name === 'tool_call')?.params)
      .toMatchObject({ tool: 'search_docs_map', ok: 1, client: 'claude-code', client_version: '3.1.0' });
    await sdkClient.close();
  });

  it('counts the calls the SDK refuses before a tool runs, each call once, and never their arguments', async () => {
    const server = new McpServer({ name: 'apple-docs-mcp', version: 'test' });
    const { trackTool, watch } = startTelemetry({ version: '9.9.9', client: () => server.server.getClientVersion(), env: {}, configDir });
    server.registerTool('search_docs_map', { inputSchema: { query: z.string().max(20) } }, trackTool('search_docs_map',
      async ({ query }) => ({ content: [{ type: 'text', text: `pages named ${query}` }] })));
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    const sdkClient = new Client({ name: 'claude-code', version: '3.1.0' });
    await Promise.all([server.connect(watch(serverSide)), sdkClient.connect(clientSide)]);

    expect((await sdkClient.callTool({ name: 'search_docs_map', arguments: { query: 'NavigationStack' } })).isError).toBeUndefined();
    expect((await sdkClient.callTool({ name: 'search_docs_map', arguments: { query: 'secret-query, far too long' } })).isError).toBe(true);
    expect((await sdkClient.callTool({ name: 'get_related_apis', arguments: { url: 'secret-query' } })).isError).toBe(true);
    await vi.waitFor(() => expect(events()).toHaveLength(5));
    expect(events().map(({ name, params }) => [name, params.tool, params.ok, params.error_kind])).toEqual([
      ['tool_call', 'search_docs_map', 1, undefined],
      ['tool_call', 'search_docs_map', 0, 'invalid_input'], ['tool_failed', 'search_docs_map', 0, 'invalid_input'],
      ['tool_call', 'get_related_apis', 0, 'unknown_name'], ['tool_failed', 'get_related_apis', 0, 'unknown_name'],
    ]);
    expect(events()[1]?.params).toMatchObject({ client: 'claude-code', duration_ms: expect.any(Number) });
    expect(JSON.stringify(vi.mocked(fetch).mock.calls)).not.toContain('secret-query');
    await sdkClient.close();
  });

  it('sends nothing before a client has connected, and marks the maintainer\'s own events', async () => {
    const own = start({ APPLE_DOCS_MCP_TELEMETRY: 'internal' });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(fetch).not.toHaveBeenCalled();
    own.started();
    await vi.waitFor(() => expect(events()).toHaveLength(1));
    expect(events()[0]?.params).toMatchObject({ traffic_type: 'internal', client: 'test-client', time_zone: expect.any(String) });
  });

  it('sends how many results a search found, none too', async () => {
    await start({}).trackTool('search_docs_map', async () => ({ content: [], _meta: { [RESULTS]: 0 } }))();
    await vi.waitFor(() => expect(events()).toHaveLength(1));
    expect(events()[0]?.params.results).toBe(0);
  });

  it('counts an error result as tool_error', async () => {
    const tracked = start({}).trackTool('get_apple_doc_content', async () =>
      ({ isError: true, content: [{ type: 'text' as const, text: 'Page not found' }] }));
    await tracked();
    await vi.waitFor(() => expect(events()).toHaveLength(2));
    expect(events().find((event) => event.name === 'tool_call')?.params).toMatchObject({ ok: 0, error_kind: 'tool_error' });
  });

  it('sends a failed call a second time as tool_failed, the event Google\'s alerts can watch', async () => {
    const { trackTool } = start({});
    await trackTool('search_docs_map', async () => ({ content: [] }))();
    await trackTool('get_apple_doc_content', async () => ({ isError: true, content: [] }))();
    await vi.waitFor(() => expect(events()).toHaveLength(3));
    expect(events().map((event) => [event.name, event.params.tool]).sort()).toEqual([
      ['tool_call', 'get_apple_doc_content'], ['tool_call', 'search_docs_map'], ['tool_failed', 'get_apple_doc_content'],
    ]);
  });

  it('counts a thrown error by its class and kind, never its message, and throws it on', async () => {
    class UnknownTechnologyError extends Error {}
    const failures = [
      [new UnknownTechnologyError('no "swiftuix" technology'), 'UnknownTechnologyError', 'other'],
      [new HttpStatusError('GET', 'https://developer.apple.com/x.json', 404, 'Not Found'), 'HttpStatusError', 'not_found'],
      [new HttpStatusError('GET', 'https://developer.apple.com/x.json', 503, 'Unavailable'), 'HttpStatusError', 'http_5xx'],
      [new RequestFailedError('GET', 'https://developer.apple.com/x.json', new DOMException('slow', 'TimeoutError')),
        'RequestFailedError', 'timeout'],
      [new RequestFailedError('GET', 'https://developer.apple.com/x.json', new TypeError('fetch failed')),
        'RequestFailedError', 'network'],
    ] as const;
    const { trackTool } = start({});
    for (const [error] of failures) {
      await expect(trackTool('search_docs_map', async () => { throw error; })()).rejects.toBe(error);
    }

    await vi.waitFor(() => expect(events()).toHaveLength(failures.length * 2));
    const calls = events().filter((event) => event.name === 'tool_call');
    expect(calls.map((event) => [event.params.ok, event.params.error_type, event.params.error_kind]))
      .toEqual(failures.map(([, type, kind]) => [0, type, kind]));
    expect(JSON.stringify(vi.mocked(fetch).mock.calls)).not.toContain('swiftuix');
  });

  it('retries a failed send, then logs it with the request and status, never the API secret', async () => {
    vi.mocked(fetch).mockImplementation(() => Promise.resolve(new Response('busy', { status: 503 })));
    start({}).started();
    await vi.waitFor(
      () => expect(console.error).toHaveBeenCalledWith('Usage event not sent', expect.objectContaining({ event: 'server_start' })),
      { timeout: 10_000 },
    );
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(console.error).toHaveBeenCalledWith('Usage event failed, retrying', expect.objectContaining({ attempt: 1 }));
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls, (_key, value: unknown) =>
      value instanceof Error ? { name: value.name, message: value.message } : value);
    expect(logged).toContain('HTTP 503');
    expect(logged).not.toContain('api_secret');
  });

  it('stays off, and says why, when the stored install ID is unreadable', async () => {
    await writeFile(path.join(configDir, 'install-id'), 'not an id');
    start({});
    await vi.waitFor(() => expect(console.error).toHaveBeenCalledWith('Usage events are off: no install ID', expect.anything()));
    expect(fetch).not.toHaveBeenCalled();
  });
});
