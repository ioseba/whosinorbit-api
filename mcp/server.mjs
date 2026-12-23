#!/usr/bin/env node
// Standalone zero-dependency local stdio MCP client/bridge for WhosInOrbit Open Space API.
// Connects Claude Desktop, Cursor, Codex, or Antigravity to https://api.whosinorbit.com/mcp
// (or any self-hosted instance via WHOSINORBIT_MCP_URL).

import readline from "node:readline";

const ENDPOINT = process.env.WHOSINORBIT_MCP_URL || "https://api.whosinorbit.com/mcp";

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
    return;
  }
  if (req.id === undefined) return; // Ignore notifications with no id
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "WhosInOrbit-MCP-Stdio/2.0" },
      body: JSON.stringify(req)
    });
    const out = await res.json();
    process.stdout.write(JSON.stringify(out) + "\n");
  } catch (err) {
    process.stdout.write(JSON.stringify({
      jsonrpc: "2.0",
      id: req.id,
      error: { code: -32000, message: `Bridge fetch failed: ${err?.message || err}` }
    }) + "\n");
  }
});
