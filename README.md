<p align="center">
  <img src="assets/logo.png" alt="FOX logo" width="420">
</p>

# FOX — Focus Orchestration &amp; eXecution

FOX is a project tracker that stores its state in your Git repository. Change
proposals, a dependency-aware task graph, decision records, and optional risk and
evidence registers are kept as Markdown, YAML and JSONL files, so any human or AI
agent can read them with the tools it already has.

For a fictional project example, open the [generic FOX roadmap walkthrough](https://sabiniano-technology-public.github.io/FOX-Framework-Public/walkthrough/).

The CLI is `bin/fox`: a single Node.js script that reads and writes those files,
installs standard Git hooks, and regenerates the derived status documents. There
is no database, no server, and no npm dependency.

**Live page:** https://sabiniano-technology-public.github.io/FOX-Framework-Showcase/

The CLI, its test suite and its own governance data live in the framework repo:
[Sabiniano-Technology-Public/FOX-Framework-Public](https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public).

## Try a project review in Offidia

[Open the interactive review](https://sabiniano-technology-public.github.io/FOX-Framework-Showcase/#review)
and choose a scenario. A fictional team is adding keyword search to a notes app.
Compare three distinct results against the reviewer's expected answer. See why
a repeated run, a missing result or a checker that accepts bad data puts the
task on hold. The demo uses fixed examples and runs no project code.

1. Select **Download project** for the [starter notebook](fox-project.html).
   Select **Save review (.md)** to keep the current scenario alongside it.
2. In [Offidia](https://cr545l.github.io/offidia/#p/p-start), choose
   **Import → From offidia…** and select `fox-project.html`. Pick the project
   pages you want to bring into your notebook.
3. Import `note-search-review.md` separately as Markdown. Compare the search
   specification, task status and next action before recording a decision.

The downloads contain synthetic data only. Opening Offidia sends no project
files. Import is manual and edits stay in your notebook. A reviewer decides
whether to accept changes in Git.

## Requirements

- `git`
- Node.js 18 or newer (`node --version`)

Nothing is installed globally.

## How it works

One command per step; each one edits a file in the repository.

```sh
./bin/fox scout new add-note-search                  # change proposal: why, approach, tasks
./bin/fox bead-new --scope "src/**,test/**" \
    --require-test-first "Add keyword search"        # one task, with gates attached
./bin/fox ready                                      # tasks whose deps are all closed
./bin/fox claim bd-bea1a7 claude-code                # record the assignee
./bin/fox checkpoint add-note-search step-2 ok       # record which step finished
./bin/fox close bd-bea1a7 \
    --test-evidence "npm test -> 5 passed"           # close against the gate
./bin/fox sync && ./bin/fox handoff                  # regenerate status files
```

`close` refuses a gated task until the gate is satisfied:

```text
$ ./bin/fox close bd-bea1a7
[fox] Error: Bead bd-bea1a7 requires a recorded test result to close
(fox close bd-bea1a7 --test-evidence "<command -> result>", or --force to override).
```

Full detail: [docs/workflow.md](docs/workflow.md).

## Files

| Path | Contents |
|---|---|
| `THE_DEN.md` | Repository rules: licensing, stack constraints, change and task discipline |
| `AGENTS.md` | The instructions every agent reads; mirrored to `CLAUDE.md`, `GEMINI.md`, … |
| `fox.config.yaml` | Licensing allow/deny lists, sprint budgets, branding, enabled agents |
| `tracks/<name>.md` | Current behaviour of one capability area |
| `scouts/<slug>/` | A change proposal: `proposal.md`, `design.md`, `tasks.md` |
| `.beads/issues.jsonl` | The task graph — one JSON object per line |
| `lore/0001-<slug>.md` | Numbered decision records (MADR shape) |
| `sprints/sprint-NN.md` | Sprint scope with token and USD budgets |
| `evidence/sources.jsonl` | Source records with a precedence tier |
| `evidence/discrepancies.jsonl` | Conflicting claims, open until reconciled |
| `risk/gaps.jsonl` | Known risks and unproven assumptions, with owners |
| `authority/register.jsonl` | Which repository is canonical for a subject |
| `sessions/<agent>/<date>.md` | Dated, redacted session notes |
| `TRAILS.md` · `REPO_MAP.md` · `COMMANDS.md` · `HANDOFF.md` | Generated status and index files |

`fox init` writes a minimal set — `AGENTS.md`, `.beads/issues.jsonl`,
`HANDOFF.md` and the hooks — and `fox bootstrap` writes everything above.
File-by-file formats: [docs/anatomy.md](docs/anatomy.md).

Each task is one line:

```json
{"id":"bd-bea1a7","title":"Add keyword search to the notes store","description":"","status":"open","deps":[],"scout":null,"priority":"normal","assignee":null,"phase":null,"milestone":null,"slice":null,"owner":null,"acceptance_evidence_required":false,"acceptance_evidence":null,"require_test_first":true,"test_evidence":null,"scope":["src/**","test/**"],"created":"2026-12-08T07:52:57.925Z","updated":"2026-12-08T07:52:57.925Z"}
```

A task is ready when every id in `deps` is `closed`. Dependencies are edited in
that line; `./bin/fox ready` derives readiness from it.

## Guards

Guards are per task, set at creation:

- `--require-evidence` — `close` needs `--evidence "<link or note>"`.
- `--require-test-first` — `close` needs `--test-evidence "<command -> result>"`.
- `--scope "src/**,docs/*.md"` — `scope check` lists staged files outside those paths.
- Git hooks — `pre-commit` and `pre-push` reject lines shaped like API or private keys.
- `lore stale --days 90` — lists decision records not reviewed in that window.
- `sprints/` — token and USD budgets, reported by `./bin/fox budget`.

Overrides (`FOX_ALLOW_SECRET=1`, `close --force`) are recorded in the task or the
hook output.

## Agent setup

`AGENTS.md` is the source. `./bin/fox sync` regenerates the mirrors:
`CLAUDE.md`, `GEMINI.md`, `QWEN.md`, `.windsurfrules`, `.junie/guidelines.md` and
`.github/copilot-instructions.md`.

`./bin/fox mcp setup` writes MCP client configs pointing at `mcp/fox-mcp.mjs`, a
stdio server that exposes the same operations as tools. See
[docs/mcp-integration.md](docs/mcp-integration.md).

## Installing into a new repository

```sh
git clone --depth 1 https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.git /tmp/fox
cp -r /tmp/fox/bin /tmp/fox/scripts /tmp/fox/router /tmp/fox/mcp .
./bin/fox init              # AGENTS.md, .beads/issues.jsonl, HANDOFF.md, git hooks
./bin/fox init --full       # plus tracks/, lore/, sprints/, evidence/, risk/, authority/
```

`init` writes only those three files and the hooks. The other six folders are
modules, added with `--full` or one at a time with `./bin/fox enable <module>`.

## Installing into an existing repository

```sh
git clone --depth 1 https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.git /tmp/fox
node /tmp/fox/bin/fox bootstrap .            # plan only, writes nothing
node /tmp/fox/bin/fox bootstrap . --apply    # apply on branch fox/bootstrap
```

The plan lists every path it would add, update, append to, merge, keep or skip.
`--apply` makes one commit on `fox/bootstrap`, installs the hooks, then runs
`doctor` and `test` in the target. Files you already have are not overwritten:
FOX appends a marked block instead. Undo with `--undo`.

Existing checklists and gap tables can be imported:

```sh
node /tmp/fox/bin/fox bootstrap . --apply --import-tasks TODO.md --import-gaps GAPS.md
```

The source files are read, never modified. More: [docs/adopt.md](docs/adopt.md).

## Documentation

| Document | Contents |
|---|---|
| [docs/concepts.md](docs/concepts.md) | Each term and the file it names |
| [docs/workflow.md](docs/workflow.md) | The loop end to end, gates, and what to do when two agents collide |
| [docs/anatomy.md](docs/anatomy.md) | Every file with its real format |
| [docs/cli.md](docs/cli.md) | Command reference by purpose |
| [docs/adopt.md](docs/adopt.md) | Bootstrap, imports, upgrades, undo |
| [docs/mcp-integration.md](docs/mcp-integration.md) | Driving the task graph from an agent harness |

## This repository

```
index.html            the showcase page
fox-project.html      fictional project for manual import into Offidia
assets/               logo, favicon, stylesheet, script
docs/                 the six documents above
.github/workflows/    deploys the page to GitHub Pages
```

The page is static: no build step and no external assets. Preview it with
`python3 -m http.server` or by opening `index.html`.

To publish it: **Settings → Pages → Build and deployment → Source: GitHub
Actions**, then push to `main`. The included workflow publishes the repository
root to `https://sabiniano-technology-public.github.io/FOX-Framework-Showcase/`.

## Status

Version 0.3. File formats are stable; the CLI surface is still changing between
minor versions. See the framework repo's `MILESTONES.md`.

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
