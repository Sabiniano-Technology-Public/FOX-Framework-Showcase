# Using FOX's MCP server from an agent harness

The rest of this site covers tracking work with FOX. This page covers a related
setup: an agent runtime reading and updating the task graph during a run, instead
of a human or chat session calling `fox ready` between runs.

## The server

`mcp/fox-mcp.mjs` is a stdio MCP server with no dependencies. It speaks
newline-delimited JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`) and
exposes the FOX operations as tools: `fox_ready_tasks`, `fox_claim_task`,
`fox_release_task`, `fox_log_lore`, `fox_handoff`, `fox_create_scout`, and
others. When a client asks for `resources/list` it also returns the read-only
resources, such as `fox://den`, `fox://trails`, `fox://gaps` and
`fox://stale-lore`.

Any harness that can start an external tool over stdio can point a server entry at
this file. The configuration is one entry:

```jsonc
// whatever your harness calls an MCP server list
{
  "name": "fox",
  "command": "node /path/to/your/repo/mcp/fox-mcp.mjs"
}
```

With that in place, the agent can call `fox_ready_tasks` to list unblocked work,
`fox_claim_task` before starting a task, and `fox_log_lore` when it reverses an
earlier decision, without shelling out to `./bin/fox`.

## Using a task as the run's goal

With the setup above the agent has read and write access during a run, but the run
still starts from a goal a human typed. If your harness has a verification step
and a budget stop, the task can be the goal instead:

1. Resolve the run's goal from `.beads/issues.jsonl` by id rather than free text.
2. Claim the task at the start of the run (`fox_claim_task`, or the equivalent
   write to the JSONL file).
3. When the verification command passes, close the task with its output as the
   test evidence (`fox close --test-evidence "<command> -> <result>"`).

Step 3 is what makes the evidence gate meaningful: the recorded result is the
output of a command, not the model's statement that it worked.

## What it requires

- No new dependency: `mcp/fox-mcp.mjs` ships with FOX and is present after
  bootstrap.
- No fork of FOX: the change is in the harness's config and, for the second
  pattern, its run loop.
- No network service, daemon or authentication: it is a subprocess over stdio.
