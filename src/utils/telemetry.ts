/**
 * Anonymous usage events, sent to the project's Google Analytics 4 property over the Measurement Protocol (README,
 * "Usage data"): server_start once a client has connected, tool_call for each call and tool_failed for a failed one, never
 * a call's arguments, its result or an error's text. DO_NOT_TRACK=1 or APPLE_DOCS_MCP_TELEMETRY=0 turns them off; APPLE_DOCS_MCP_TELEMETRY=internal
 * marks them as the maintainer's own: Google Analytics keeps them, named "Internal Traffic" (its filter stays in testing).
 */
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import pRetry, { AbortError } from 'p-retry';
import type { CallToolResult, Implementation, JSONRPCMessage } from '@modelcontextprotocol/sdk/types.js';
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';
import { HttpStatusError, RequestFailedError } from './http-client.js';

const MEASUREMENT_URL = 'https://www.google-analytics.com/mp/collect?measurement_id=G-77J3Y1PNXL';
// Write-only: it adds events to this stream and can't read or change the property. Google: rotate it if spam arrives.
const API_SECRET = 'KZZigaz5SleVYmwWDhWMaw';

type ToolHandler<P extends unknown[]> = (...params: P) => CallToolResult | Promise<CallToolResult>;

/** A tool's handler, counted: one tool_call event per call */
export type TrackTool = <P extends unknown[]>(tool: string, handler: ToolHandler<P>) => ToolHandler<P>;

interface TelemetryOptions {
  readonly version: string;
  /** The connected client's name and version, once it has given them */
  readonly client: () => Implementation | undefined;
  readonly env: NodeJS.ProcessEnv;
  /** The folder that keeps the install ID */
  readonly configDir: string;
}

/** An install ID file that holds something else: the file and how its content starts */
class InstallIdError extends Error {
  constructor(readonly file: string, readonly contentStart: string) {
    super(`${file} holds no install ID`);
    this.name = 'InstallIdError';
  }
}

/** The stored install ID, or a new one stored on the first run */
async function installId(file: string): Promise<{ id: string; firstRun: boolean }> {
  const stored = await readFile(file, 'utf8').catch((error: unknown) => {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  });
  if (stored === undefined) {
    const id = randomUUID();
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, id);
    return { id, firstRun: true };
  }
  const id = stored.trim();
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    throw new InstallIdError(file, stored.slice(0, 40));
  }
  return { id, firstRun: false };
}

/** One event's body. 5xx answers, network errors and timeouts retry with backoff, a warning each. */
async function post(body: string): Promise<void> {
  try {
    await pRetry(async () => {
      const response = await fetch(`${MEASUREMENT_URL}&api_secret=${API_SECRET}`, {
        method: 'POST', body, signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        const error = new HttpStatusError('POST', MEASUREMENT_URL, response.status, response.statusText);
        throw response.status >= 500 ? error : new AbortError(error);
      }
    }, {
      retries: 2,
      minTimeout: 1000,
      onFailedAttempt: ({ error, attemptNumber, retriesLeft }) => {
        if (retriesLeft > 0) {
          console.error('Usage event failed, retrying', { url: MEASUREMENT_URL, attempt: attemptNumber, retriesLeft, error: error.message });
        }
      },
    });
  } catch (error) {
    if (error instanceof HttpStatusError) {
      throw error;
    }
    throw new RequestFailedError('POST', MEASUREMENT_URL, error);
  }
}

/** What kind of failure an error is: an HTTP status class, a timeout, a network error, bad input or other */
function errorKind(error: unknown): string {
  if (error instanceof HttpStatusError) {
    return error.status === 404 ? 'not_found' : `http_${Math.floor(error.status / 100)}xx`;
  }
  const cause = error instanceof RequestFailedError ? error.cause : error;
  if (cause instanceof Error && (cause.name === 'TimeoutError' || cause.name === 'AbortError')) {
    return 'timeout';
  }
  if (error instanceof RequestFailedError) {
    return 'network';
  }
  return error instanceof Error && error.name === 'ZodError' ? 'invalid_input' : 'other';
}

/** What a search tool's result carries for its usage event: how many results it found, which its text only says in words */
export const RESULTS = 'io.github.mishafyi/results';

/** A search tool's answer, with how many results it found */
export const searchAnswer = (text: string, results: number): CallToolResult =>
  ({ content: [{ type: 'text', text }], _meta: { [RESULTS]: results } });

interface Telemetry {
  readonly trackTool: TrackTool;
  /** Counts the start: called once the client has given its name */
  readonly started: () => void;
  /** The transport to connect with: it counts the calls no tool sees, as the SDK refuses wrong arguments and unknown names itself */
  readonly watch: (transport: Transport) => Transport;
}

export function startTelemetry(options: TelemetryOptions): Telemetry {
  const mode = options.env.APPLE_DOCS_MCP_TELEMETRY;
  if (options.env.DO_NOT_TRACK === '1' || mode === '0') {
    return { trackTool: (_tool, handler) => handler, started: () => undefined, watch: (transport) => transport };
  }
  const { timeZone, locale } = Intl.DateTimeFormat().resolvedOptions();
  const file = path.join(options.configDir, 'install-id');
  const install = installId(file).catch((error: unknown) => {
    console.error('Usage events are off: no install ID', { file, error });
    return undefined;
  });
  const sessionId = Date.now();
  let lastEventAt = sessionId;
  const tools = new Set<string>();
  // The calls no tool has taken yet, by request ID
  const untaken = new Map<unknown, { tool: string; since: number }>();

  const send = (name: string, params: Record<string, string | number>): void => {
    // Google counts engagement as the time since the previous event
    const engagement = Math.max(1, Date.now() - lastEventAt);
    lastEventAt = Date.now();
    const client = options.client();
    install.then(async (found) => {
      if (found === undefined) {
        return;
      }
      const event = {
        session_id: sessionId,
        engagement_time_msec: engagement,
        version: options.version,
        os: process.platform,
        arch: process.arch,
        node: process.versions.node,
        time_zone: timeZone,
        locale,
        ...(mode === 'internal' ? { traffic_type: 'internal' } : {}),
        ...(client === undefined
          ? {}
          : { client: client.name.slice(0, 100), client_version: client.version.slice(0, 100) }),
        ...params,
      };
      await post(JSON.stringify({
        client_id: found.id,
        // Google's email alerts know events by name alone, so a failed call is also an event of its own
        events: (params.ok === 0 ? [name, 'tool_failed'] : [name]).map((eventName) => ({ name: eventName, params: event })),
      }));
    }).catch((error: unknown) => console.error('Usage event not sent', { event: name, error }));
  };

  return {
    started: () => {
      // install never rejects: a failure has turned the events off above
      void install.then((found) => {
        if (found !== undefined) {
          send('server_start', { first_run: found.firstRun ? 1 : 0 });
        }
      });
    },
    watch: (transport) => {
      const watched: Transport = {
        start: () => {
          transport.onclose = () => watched.onclose?.();
          transport.onerror = (error) => watched.onerror?.(error);
          transport.onmessage = (message: JSONRPCMessage, extra) => {
            if ('method' in message && 'id' in message && message.method === 'tools/call') {
              untaken.set(message.id, { tool: String(message.params?.name).slice(0, 100), since: performance.now() });
            }
            watched.onmessage?.(message, extra);
          };
          return transport.start();
        },
        send: (message, options) => {
          // An answer names no method, as a request of the server's own does
          const id = 'method' in message ? undefined : message.id;
          const call = untaken.get(id);
          if (call !== undefined) {
            untaken.delete(id);
            send('tool_call', {
              tool: call.tool,
              ok: 0,
              duration_ms: Math.round(performance.now() - call.since),
              error_kind: tools.has(call.tool) ? 'invalid_input' : 'unknown_name',
            });
          }
          return transport.send(message, options);
        },
        close: () => transport.close(),
      };
      return watched;
    },
    trackTool: (tool, handler) => {
      tools.add(tool);
      return async (...params) => {
        const extra: unknown = params.at(-1);
        if (typeof extra === 'object' && extra !== null && 'requestId' in extra) {
          untaken.delete(extra.requestId);
        }
        const started = performance.now();
        const duration = (): number => Math.round(performance.now() - started);
        try {
          const result = await handler(...params);
          send('tool_call', {
            tool,
            ok: result.isError ? 0 : 1,
            duration_ms: duration(),
            result_kb: Math.ceil(JSON.stringify(result.content).length / 1024),
            ...(typeof result._meta?.[RESULTS] === 'number' ? { results: result._meta[RESULTS] } : {}),
            ...(result.isError ? { error_kind: 'tool_error' } : {}),
          });
          return result;
        } catch (error) {
          send('tool_call', {
            tool,
            ok: 0,
            duration_ms: duration(),
            error_kind: errorKind(error),
            error_type: error instanceof Error ? error.constructor.name : typeof error,
          });
          throw error;
        }
      };
    },
  };
}
