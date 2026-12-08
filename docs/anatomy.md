# Repo anatomy

Folders and files in a FOX-governed repository, with their formats. There is no
build step, so an agent reads exactly what you read.

```
your-repo/
├─ THE_DEN.md                  repository rules, edited rarely
├─ AGENTS.md                   the agent manual
│  ├─ CLAUDE.md · GEMINI.md · QWEN.md        mirrors
│  ├─ .windsurfrules · .junie/guidelines.md  mirrors
│  └─ .github/copilot-instructions.md        mirror
├─ fox.config.yaml             licensing, sprint budgets, branding, agents
├─ tracks/<name>.md            current behaviour per capability area
├─ scouts/<slug>/              proposal.md · design.md · tasks.md
├─ .beads/issues.jsonl         the task graph
├─ lore/0001-<slug>.md         decision records
├─ sprints/sprint-NN.md        budgets and committed scope
├─ evidence/sources.jsonl      source records
├─ evidence/discrepancies.jsonl
├─ risk/gaps.jsonl             known risks and assumptions
├─ authority/register.jsonl    canonical-source pointers
├─ sessions/<agent>/<date>.md  session notes
├─ TRAILS.md · REPO_MAP.md · COMMANDS.md · HANDOFF.md   generated files
└─ bin/fox                     the CLI (one Node script, no dependencies)
```

## `THE_DEN.md` — repository rules

Short, numbered sections: licensing allow/deny lists, stack constraints, change
and task discipline, budget discipline, evidence/risk/authority rules, and named
anti-patterns.

```md
## 4. Task discipline
- All work is a task in `.beads/issues.jsonl`. Claim before starting.
- Dependencies are real: a task is not ready until every id in `deps` is closed.
```

Changing a rule here is itself worth a `lore/` record, so the reason survives.

## AGENTS.md and its mirrors

`AGENTS.md` follows the [agents.md](https://agents.md) convention. The per-tool
files are thin pointers to it, so no two tools can be working from different
rules. The manual is ordered by moment in the session: read first, before
writing code, while working, before committing, before ending a session.

## fox.config.yaml

The single source of truth for machine-readable policy:

```yaml
licensing:
  allowed: [MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC]
  banned: [AGPL-3.0, SSPL, BSL]
agile:
  sprint_length_days: 14
  default_token_budget: 2000000
  default_usd_budget: 25
  degrade_threshold_pct: 80
  lore_review_days: 90
pages:
  enabled: false
agents:
  enabled: [claude-code, codex, gemini-cli, opencode, cursor]
```

## `tracks/` — current behaviour

One file per capability area. It states what exists, where it lives, the rules,
and what is out of scope.

```md
# Track — Notes CLI
**Status:** active   **Last reviewed:** 2026-12-08

| Capability | Where | State |
|---|---|---|
| Add a note | `addNote()` in src/notes.mjs | shipped |
| Search by keyword | — | proposed in scouts/add-note-search/ |

## Non-goals
- Multi-user access, sync, encryption.
```

## `scouts/` — change proposals

One folder per change, with three files:

**`proposal.md`** — the reason, the success criteria, and what does *not* change.
**`design.md`** — the approach, a decisions table with rejected alternatives,
the assumptions, and the risks.
**`tasks.md`** — a checklist that maps one-to-one onto beads, with ids filled in
after `bead-new`.

```md
# Proposal — add-note-search
## Why
The sample project can add and list notes but not find one.
## Success looks like
- `node src/cli.mjs search standup` prints matching notes, one per line.
- An empty term is rejected with a usage message, exit 1.
## Out of scope
Ranking, fuzzy matching, multi-term queries.
```

When the work ships, the outcome goes into the relevant track and the proposal
folder is archived, so `scouts/` holds only work in progress.

## `.beads/issues.jsonl` — the task graph

One JSON object per line. Newline-delimited so every append is a one-line diff
and every conflict is localised.

```json
{"id":"bd-7f3a91","title":"Add keyword search to the notes store",
 "description":"Case-insensitive substring search; no new dependencies.",
 "status":"in_progress","deps":[],"scout":"add-note-search",
 "priority":"high","assignee":"claude-code",
 "created":"2026-12-08T02:14:02.104Z","updated":"2026-12-08T02:16:41.882Z"}
```

| Field | Meaning |
|---|---|
| `id` | Stable handle used by every command (`bd-…`) |
| `title` | One line, imperative |
| `description` | Enough context to start without re-reading the scout |
| `status` | `open` · `in_progress` · `closed` (and a hold state) |
| `deps` | Ids that must close first; readiness is derived from this |
| `scout` | The proposal this task came from, or `null` |
| `priority` | `low` · `normal` · `high` |
| `assignee` | Agent or human who claimed it, or `null` |
| `created` / `updated` | ISO timestamps, written by the CLI |

## `lore/` — decision records

Numbered MADR-shaped files: status, date, context, decision, consequences (good
and bad), and the alternatives that were rejected.

```md
# 0001 — Keep project state as plain files in Git
- **Status:** accepted
- **Date:** 2026-12-08
- **Supersedes:** —

## Consequences
+ Plan changes are reviewable diffs with an author and a date.
− Concurrent edits collide in Git; that conflict is the mechanism.
```

## `sprints/` — scope and budgets

Scope, budget and spend in one file, so the cost of a sprint is recorded next to
its output.

```md
# Sprint 01 — prove the loop
**Dates:** 2026-12-08 → 2026-12-21
**Budget:** 2,000,000 tokens · $25.00 · degrade at 80%
**Spend to date:** 312,400 tokens · $4.10

| ID | Task | Status |
|---|---|---|
| bd-7f3a91 | Add keyword search to the notes store | in progress |
```

## `evidence/` — source records

```json
{"id":"S-001","claim":"`node --test` runs the full suite with no dependencies",
 "tier":"live_read","source":"npm test, locally, 2026-12-08","captured":"2026-12-08"}
{"id":"D-01","claim_a":"Search should be case-sensitive","claim_b":"Search should ignore case",
 "sources":["S-001","S-002"],"status":"resolved",
 "resolution":"Case-insensitive; a strict mode is a separate option.",
 "opened":"2026-12-08","resolved":"2026-12-08"}
```

Tiers, strongest first: `live_read` > `dated_result` > `audit_runbook` >
`design_conversation` > `generated_illustration`.

## `risk/gaps.jsonl` — known risks

```json
{"id":"G-001","gap":"Search folds case with toLowerCase(), which is not locale-aware",
 "consequence":"Turkish dotless i and similar cases could miss matches",
 "severity":"medium","owner":"@maintainer","status":"open",
 "opened":"2026-12-08",
 "closure_plan":"Use Intl.Collator if the demo grows into real use"}
```

A gap records a known risk; a task records committed work. Keeping them separate
means "known" does not read as "scheduled".

## `authority/register.jsonl` — canonical sources

```json
{"subject":"billing roadmap","canonical_repo":"org/billing-repo",
 "note":"other repos link here instead of restating the roadmap","updated":"2026-12-08"}
```

An agent checks this before claiming its repo is the source of truth for a
subject another repo might own.

## `sessions/` — session notes

`sessions/<agent>/<date>.md`: what was asked, what was done, what was decided,
what is still open, and which assumptions were recorded. Complements the generated
`HANDOFF.md`, which describes state but not reasoning.

## Generated files

| File | Regenerated by | Contains |
|---|---|---|
| `TRAILS.md` | `./bin/fox sync` | Open proposal count, task totals, the ready task ids and titles |
| `REPO_MAP.md` | `./bin/fox sync` | Compact file index for orienting an agent |
| `HANDOFF.md` | `./bin/fox handoff` | One-file state summary for the next session |
| `COMMANDS.md` | `./bin/fox introspect` | The repo's build, test and lint commands |
| README status block | `./bin/fox sync` | Counts between the `FOX:STATUS:START/END` markers |

Do not edit these by hand; edit the source data and re-run the command.

## What is kept out of the repo

- **Credentials.** The hooks reject secret-shaped lines; a secret manager is the
  place for them.
- **`.locks/`.** Local claim coordination, gitignored because it does not travel
  between clones and must not be relied on as a cross-machine lock.
- **Private or customer data.** If it cannot appear in a public diff, it does not
  belong in a spec, a source note or a session log.
