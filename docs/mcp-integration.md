# Tying FOX into an agent harness, not just tracking work on one

Most of this site is about using FOX to track work *on* a project. This page
is about a different thing: letting an autonomous coding agent's own runtime
read and drive FOX's task graph *while it runs*, not just have a human (or a
chat session) consult `fox ready` between runs.

## Why this works with zero new code on FOX's side

`mcp/fox-mcp.mjs` is already a zero-dependency stdio MCP server. It speaks
plain newline-delimited JSON-RPC 2.0 — `initialize`, `tools/list`,
`tools/call` — and exposes FOX's own engines as callable tools:
`fox_ready_tasks`, `fox_claim_task`, `fox_release_task`, `fox_log_lore`,
`fox_handoff`, `fox_create_scout`, and more (see [`cli.md`](cli.md) for the
full list the CLI itself exposes; the MCP surface mirrors it).

Any agent harness that can host an external tool over stdio — which is most
of them, since MCP is explicitly designed for this — can point a server
entry at this file and get FOX's task graph as native tools inside the
agent's own context, with no changes to FOX and typically no changes to the
harness either. The integration is one config line:

```jsonc
// whatever your harness calls an MCP server list
{
  "name": "fox",
  "command": "node /path/to/your/repo/mcp/fox-mcp.mjs"
}
```

Once that's wired up, the agent can call `fox_ready_tasks` to see what's
unblocked, `fox_claim_task` before starting one, and `fox_log_lore` the
moment it reverses an earlier decision — all without shelling out to
`./bin/fox` and without the harness author writing a single line of
FOX-specific code.

## Taking it further: the agent as FOX's actual executor

The tool-access tier above is read/write access *from inside* a run, but the
run itself still starts from a goal a human typed. The natural next step —
if your harness has a durable, verification-gated run loop (checkpointing,
a hard budget stop, and a real `verify_cmd` rather than trusting the model's
self-report) — is to let a bead *be* the goal:

1. Resolve the run's goal directly from `.beads/issues.jsonl` by id, instead
   of free text.
2. Auto-claim the bead at the start of the run (`fox_claim_task` or the
   equivalent JSONL write).
3. On a passing `verify_cmd`, close the bead with the verification output as
   its acceptance evidence (`fox close --test-evidence "<command> -> <result>"`)
   instead of a human closing it after the fact.

At that point the harness isn't a tool FOX merely tracks — it's the thing
that actually works FOX's own task queue, with FOX's evidence gate (see
[`concepts.md`](concepts.md)) enforced by something stronger than an
honor system: a command that either passed or didn't.

## What this pattern doesn't require

- No new dependency in FOX — `mcp/fox-mcp.mjs` already exists and is part of
  every bootstrap.
- No fork of FOX — the harness-side change is entirely in the harness's own
  config and (for the deeper tier) its own run-loop code.
- No network service, no daemon, no auth — it's still a subprocess over
  stdio, same as every other MCP server FOX or your harness might host.

This is deliberately written as a pattern, not a product writeup: whatever
headless, verification-gated agent runtime you're building, the stdio-MCP
shape above is the whole interface.
