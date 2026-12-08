<p align="center">
  <img src="assets/logo.png" alt="FOX — a fox with a pipe" width="420">
</p>

# FOX — Focus Orchestration &amp; eXecution

**A zero-install, spec-driven orchestration framework for projects worked on by
humans and several AI coding agents at once.**

**Live page:** https://sabiniano-technology-public.github.io/FOX-Framework-Public/

Specs, a dependency-aware task graph, numbered decisions, sprint budgets,
evidence and risk registers, and one operating manual every agent reads — all
kept as plain Markdown, YAML and JSONL inside your Git repo. No database, no
server, no `npm install`, nothing to host.

`git` + Node.js 18+ is the entire runtime. The tracker is files; the history is
Git; the rules are readable by humans and by machines.

> **Everything lives in one public repo.** The tour, the `fox` CLI, its tests,
> the docs and the framework’s own governance data are all in
> [Sabiniano-Technology-Public/FOX-Framework-Public](https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public).

---

## The problem it solves

An AI agent starts every session with an empty context window. So the plan gets
rebuilt from memory — differently each time — and the reasoning that produced
yesterday's decision is gone. The usual fixes (a chat thread, a hosted board, a
todo list in a prompt) are either invisible to the reviewer or become another
service to run.

FOX puts that state in the repo, where it is versioned, reviewable and identical
for every tool:

| Without FOX | With FOX |
|---|---|
| Plan exists in a chat | Plan is a diff in `scouts/` and `.beads/issues.jsonl` |
| "It works" closes a task | Closure needs evidence or a test result |
| Decisions live in memory | `lore/0001-…md`, numbered and dated |
| Agents disagree quietly | One `AGENTS.md`, mirrored to every tool |
| Nobody knows what is blocked | `./bin/fox ready` derives it from `deps` |

## The loop

```
propose → plan → claim → checkpoint → prove → wrap
```

```sh
./bin/fox scout new add-note-search          # a written why, how and task list
./bin/fox bead-new --scope "src/**,test/**" \
    --require-test-first "Add keyword search" # a gated task in the graph
./bin/fox ready                              # only what dependencies allow
./bin/fox claim bd-7f3a91                    # say who is working
./bin/fox checkpoint add-note-search step-2 ok
./bin/fox close bd-7f3a91 \
    --test-evidence "npm test -> 5 passed"   # closure is a gate
./bin/fox sync && ./bin/fox handoff          # regenerate state, hand off
```

Full detail: [docs/workflow.md](docs/workflow.md).

## What gets committed

```
THE_DEN.md              global laws every agent reads first
AGENTS.md               the universal manual (mirrored to CLAUDE.md, GEMINI.md, …)
fox.config.yaml         licensing, sprint budgets, branding, enabled agents
tracks/                 living specs — the current state of the system
scouts/                 proposed changes: proposal.md, design.md, tasks.md
.beads/issues.jsonl     the task graph, one JSON object per task
lore/                   numbered architecture decision records
sprints/                sprint scope with token and USD budgets
evidence/               sources.jsonl (provenance), discrepancies.jsonl (conflicts)
risk/gaps.jsonl         known risks and unproven assumptions, with owners
authority/register.jsonl  which repo is canonical for which subject
sessions/<agent>/<date>.md  dated, redacted narrative logs
TRAILS.md · REPO_MAP.md · COMMANDS.md  generated views of the above
```

File-by-file formats: [docs/anatomy.md](docs/anatomy.md).

## Tying FOX into an agent harness itself

Tracking work *on* a project is one thing; letting an autonomous agent's own
runtime read and drive the task graph *while it runs* — via FOX's own stdio
MCP server, `mcp/fox-mcp.mjs` — is another. One config line gets an agent
`fox_ready_tasks`, `fox_claim_task`, and `fox_log_lore` as native tools mid-run,
with zero changes to FOX. See [docs/mcp-integration.md](docs/mcp-integration.md).

## Guardrails you can switch on

- **Evidence gate** — `bead-new --require-evidence`; `close` needs a link or note.
- **Test-first gate** — `bead-new --require-test-first`; `close` needs a recorded command and result.
- **Scope gate** — `bead-new --scope "src/**,docs/*.md"`; `scope check` flags staged files outside it.
- **Secret hooks** — `pre-commit` and `pre-push` block API-key and private-key shaped lines.
- **Decision staleness** — `lore stale --days 90` surfaces architecture nobody re-read.
- **Budget guardrails** — sprint token/USD budgets; stop starting work at the degrade threshold.

Every bypass (`FOX_ALLOW_SECRET=1`, `close --force`) is a logged, visible
exception — never the normal path.

## Works with your agents

`AGENTS.md` is the single source of truth, mirrored to `CLAUDE.md`, `GEMINI.md`,
`QWEN.md`, `.windsurfrules`, `.github/copilot-instructions.md` and
`.junie/guidelines.md`, so Claude Code, Codex, Gemini CLI, Cursor, Copilot,
Qwen, OpenCode, Windsurf and Junie cannot quietly disagree.

`./bin/fox mcp setup` writes ready-to-copy MCP client configs pointing at the
same zero-dependency stdio server, so agents can call FOX as tools instead of
shelling out.

## Adopting it

Requirements: `git` and Node.js 18+ (`node --version`). Nothing is installed
globally.

```sh
# macOS / Linux — shows the plan first, asks before writing
curl -fsSL https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.sh | sh

# Windows PowerShell
irm https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.ps1 | iex
```

FOX is **additive only**. It never deletes or overwrites your files: files you
already have get a clearly marked FOX block appended, and every change lands on
`fox/bootstrap` as one commit, so you review it like any other change. Undo with
`--undo`, or delete the branch.

Already tracking work in `TODO.md` or `GAPS.md`?

```sh
curl … | sh -s -- --yes --import-tasks TODO.md --import-gaps GAPS.md
```

Checklists and tracker tables become tasks (status, owners and ids kept) and
risks become register entries. Your original files are never modified.

More: [docs/adopt.md](docs/adopt.md).

## Documentation

| Document | What it covers |
|---|---|
| [docs/concepts.md](docs/concepts.md) | The vocabulary — den, tracks, scouts, beads, lore, sprints, evidence, risk, authority, sessions |
| [docs/workflow.md](docs/workflow.md) | The loop end to end, including what to do when two agents collide |
| [docs/anatomy.md](docs/anatomy.md) | Every file and its real format, with examples |
| [docs/cli.md](docs/cli.md) | Command reference, grouped by purpose |
| [docs/adopt.md](docs/adopt.md) | Bootstrap, imports, upgrades, MCP setup, undo |

## This repository

```
index.html            the showcase page (open it, or publish it with Pages)
assets/               logo.png, favicon.png, the original logo-source.webp,
                      plus the stylesheet and script
docs/                 the five documents above
.github/workflows/    deploy the page to GitHub Pages
```

The page is static: no build step, no framework, no external assets. To preview
it locally, serve the folder (`python3 -m http.server`) or open `index.html`.

To publish it: **Settings → Pages → Build and deployment → Source: GitHub
Actions**, then push to `main`. The included workflow publishes the repository
root to `https://sabiniano-technology-public.github.io/FOX-Framework-Public/`.
Put that URL in the repository's **About → Website** field so the link shows up
in the repo header.

## Status

**Early build (v0.1).** The model and the file formats are stable enough to
adopt and review; the CLI surface is still moving. See the framework repo's
`MILESTONES.md` for current state.

## Author

Created and maintained by **Shiy Sabiniano**.

- All links: [links.sabiniano.tech](https://links.sabiniano.tech/)
- GitHub: [@xgrayfoxss21](https://github.com/xgrayfoxss21)
- X: [@ShiySabiniano](https://x.com/ShiySabiniano)
- LinkedIn: [shiy-sabiniano](https://www.linkedin.com/in/shiy-sabiniano)

FOX is independent and not affiliated with Anthropic, OpenAI, Google, or
Microsoft/GitHub.

## License

MIT — see [LICENSE](LICENSE). Concepts are credited to the projects that
inspired them in the framework repo's `ATTRIBUTION.md`.
