# CLI reference

One entry point: `./bin/fox`. Run it with no arguments for the full command
list and the flags of the installed version.

Most commands only touch the files described in [anatomy](anatomy.md), and
re-running one is safe.

## Setup

| Command | What it does |
|---|---|
| `./bin/fox init` | Write the minimal set into a repository: `AGENTS.md`, `.beads/issues.jsonl`, `HANDOFF.md` and the git hooks |
| `./bin/fox init --full` | Also write `tracks/`, `lore/`, `sprints/`, `evidence/`, `risk/` and `authority/` |
| `./bin/fox init --modules lore,risk` | Write only the named modules |
| `./bin/fox init --mirrors` | Also write the per-tool copies of `AGENTS.md` |
| `./bin/fox enable <module>` / `enable --list` | Add one module later, or list them with a description each |

## Orient

| Command | What it does |
|---|---|
| `./bin/fox doctor` | Verify `git`, Node 18+ and repo health; flags duplicated bead ids and stale hooks |
| `./bin/fox ready` | List tasks whose dependencies are all closed |
| `./bin/fox status <id> <state>` | Move a task: `planned`, `ready`, `open`, `in_progress`, `blocked`, `in_review`, `closed`, `hold` |
| `./bin/fox tui` | Terminal dashboard |
| `./bin/fox score` | Print the repo's readiness score (0–100) and the checks behind it |
| `./bin/fox resume` | Where the last session actually stopped |

## Specs and tasks

| Command | What it does |
|---|---|
| `./bin/fox scout new <slug>` | Create `scouts/<slug>/` with proposal, design and tasks |
| `./bin/fox bead-new "<title>"` | Append a task to the graph |
| `./bin/fox claim <id>` / `release <id>` | Take or return a task |
| `./bin/fox close <id>` | Close it — subject to its gates |
| `./bin/fox checkpoint <scout> <step> ok\|failed` | Record progress that survives a dropped session |
| `./bin/fox scope check` | Compare staged files against the claimed task's `--scope` |
| `./bin/fox sweep` | Repo-wide lint for governance drift |
| `./bin/fox contract` | Check declared contracts |

Common `bead-new` flags: `--dep <id>[,<id>]` (repeatable), `--priority
low|normal|high`, `--scope "src/**,test/**"`, `--require-evidence`,
`--require-test-first`, `--owner <name>`, `--phase`, `--milestone`, `--slice`.
Common `close` flags: `--evidence "<link or note>"`,
`--test-evidence "<command -> result>"`, `--force` (recorded override).

## Decisions

| Command | What it does |
|---|---|
| `./bin/fox lore "<title>"` | Start a numbered record in `lore/` |
| `./bin/fox lore stale --days 90` | List decisions nobody has confirmed recently |
| `./bin/fox lore review <id> "<note>"` | Confirm a decision still holds |

## Evidence, risk and authority

| Command | What it does |
|---|---|
| `./bin/fox source add --kind <tier> "<claim>"` | Record a tiered provenance entry |
| `./bin/fox source list` | Show every recorded source |
| `./bin/fox discrepancy add "<claim A>" --vs "<claim B>" --sources S-001,S-002` | Record a conflict |
| `./bin/fox discrepancy resolve <id> "<resolution>"` | Close it |
| `./bin/fox gap add --severity high --owner <who> "<gap>"` | Add a risk or unproven assumption |
| `./bin/fox gap resolve <id> "<evidence>"` | Close a gap |
| `./bin/fox authority add --repo <owner/repo> "<subject>"` | Declare a canonical source |
| `./bin/fox authority check "<subject>"` | Defer if another repo already owns it |

## Sessions and sprints

| Command | What it does |
|---|---|
| `./bin/fox session-log --agent <name> "<summary>" --todo "<next>"` | Dated, redacted narrative entry |
| `./bin/fox budget` | Current sprint spend against its budget |
| `./bin/fox sync` | Regenerate every derived document |
| `./bin/fox handoff` | Write `HANDOFF.md` for the next session |
| `./bin/fox introspect` | Rewrite `COMMANDS.md` from the repo's real build files |

## Quality and guardrails

| Command | What it does |
|---|---|
| `./bin/fox test [--coverage] [--watch]` | Zero-dependency suite via `node --test` |
| `./bin/fox hooks` | Hook status: installed, stale, missing or foreign |
| `./bin/fox hooks install` / `uninstall` | Install or remove them; a pre-existing hook is backed up and chained |
| `./bin/fox customize` | Guided setup: hooks, `COMMANDS.md`, budgets |

## Multi-agent and publishing

| Command | What it does |
|---|---|
| `./bin/fox mcp setup` | Write ready-to-copy MCP configs for Claude Code, Cursor, Gemini CLI, OpenCode/Roo, Codex and Continue.dev |
| `./bin/fox sync` | Refresh the mirrors (`CLAUDE.md`, `GEMINI.md`, …) from `AGENTS.md` |
| `./bin/fox pages on\|off` | Toggle the read-only GitHub Pages status dashboard |
| `./bin/fox brand` | Regenerate renamed branding from `fox.config.yaml#whitelabel` |
| `./bin/fox github-init` | Create the repo, labels and issue templates for a new project |

## Adopting, upgrading, undoing

| Command | What it does |
|---|---|
| `./bin/fox bootstrap <target>` | Show the plan for adopting FOX in another repo; writes nothing |
| `./bin/fox bootstrap <target> --apply` | Apply it on branch `fox/bootstrap`, one commit |
| `./bin/fox bootstrap <target> --import-tasks TODO.md` | Turn an existing checklist into beads |
| `./bin/fox bootstrap <target> --import-gaps GAPS.md` | Fill the risk register from an existing table |
| `./bin/fox bootstrap <target> --undo` | Remove everything FOX added and restore your files |

The installer (`install.sh` / `install.ps1`) is a thin wrapper around
`bootstrap`: it fetches a temporary copy of the framework, prints the plan, asks
for confirmation, then applies.

## Environment variables

| Variable | Effect |
|---|---|
| `FOX_ALLOW_SECRET=1` | One-off bypass of the secret scan (visible exception) |
| `FOX_ALLOW_OUT_OF_SCOPE=1` | One-off bypass of the scope gate |
| `FOX_ALLOW_PUSH=1` | One-off bypass of the pre-push guard |
| `FOX_ALLOW_DEN_EDIT=1` | Permit editing `THE_DEN.md` |
| `FOX_SKIP_HOOKS=1` | Skip automatic hook installation |

Use them for false positives only; each one removes the check for that run.
