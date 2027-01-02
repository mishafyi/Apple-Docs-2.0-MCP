# Security policy

## Report a vulnerability

[Report it privately](https://github.com/mishafyi/Apple-Docs-2.0-MCP/security/advisories/new), not in a public issue. Say which
version you used, how to reproduce the problem, and what an attacker could do with it.

You'll get an answer within 7 days. Please keep the vulnerability private until a fixed version is out. The advisory
published then will credit you, unless you'd rather stay anonymous.

## Supported versions

Only the [latest version on npm](https://www.npmjs.com/package/apple-docs-2.0-mcp) gets security fixes.

## Scope

The server opens no port. It reads Apple's sites, and the Swift files your agent gives `check_swift`. If a link or a page can
make it read anything else, that's a vulnerability.

By design, so not a vulnerability: the Google Analytics key in the source, which can only add usage events.
