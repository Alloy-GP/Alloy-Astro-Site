// Call the Ahrefs remote MCP server (JSON-RPC over Streamable HTTP) without a session refresh.
// Usage: node scripts/dev/ahrefs.mjs list | node scripts/dev/ahrefs.mjs call <tool> '<json args>'
import { readFileSync, existsSync } from 'node:fs';
// Key: AHREFS_MCP_KEY in the environment, else from .secrets/mcp.env (gitignored).
const KEY = process.env.AHREFS_MCP_KEY || (existsSync('.secrets/mcp.env') ? readFileSync('.secrets/mcp.env', 'utf8').match(/AHREFS_MCP_KEY=(\S+)/)?.[1] : undefined);
if (!KEY) { console.error('Set AHREFS_MCP_KEY (an Ahrefs MCP-scoped key) in the environment or in .secrets/mcp.env'); process.exit(2); }
const U = 'https://api.ahrefs.com/mcp/mcp';
const H = { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
const parse = async (r) => { const t = await r.text(); const line = t.split('\n').find((l) => l.startsWith('data: ')) ?? t; return JSON.parse(line.replace(/^data: /, '')); };
const init = await fetch(U, { method: 'POST', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'alloy-sweep', version: '1.0' } } }) });
const sid = init.headers.get('mcp-session-id'); await parse(init);
const HS = sid ? { ...H, 'Mcp-Session-Id': sid } : H;
await fetch(U, { method: 'POST', headers: HS, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) });
const rpc = async (method, params) => parse(await fetch(U, { method: 'POST', headers: HS, body: JSON.stringify({ jsonrpc: '2.0', id: 2, method, params }) }));
const [cmd, tool, argsJson] = process.argv.slice(2);
if (cmd === 'list') { const d = await rpc('tools/list', {}); for (const t of d.result.tools) console.log(t.name); }
else if (cmd === 'call') {
  const d = await rpc('tools/call', { name: tool, arguments: argsJson ? JSON.parse(argsJson) : {} });
  if (d.error) { console.log(JSON.stringify(d.error, null, 1)); process.exit(1); }
  for (const c of d.result.content ?? []) console.log(c.type === 'text' ? c.text : JSON.stringify(c));
  if (d.result.isError) process.exit(1);
}
