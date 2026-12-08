# Concepts

FOX has a small vocabulary, and each word maps to a file you can open. This page
is the map.

## Why files

Every piece of orchestration state is Markdown, YAML, JSON or JSONL inside the
repository. That single decision buys the rest:

- **A plan change is a diff** with an author, a date and a review.
- **Nothing needs to run** for a human or an agent to read the plan.
- **Forking or archiving the repo** carries the entire project history with it.
- **No credentials to distribute**, and no service whose outage blocks work.

The cost is honest too: concurrent edits collide in Git. FOX treats that merge
conflict as the coordination mechanism (see [workflow](workflow.md#when-two-agents-collide)).

## The vocabulary

| FOX term | File | What it is | Inspired by |
|---|---|---|---|
| **The den** | `THE_DEN.md` | Global, rarely-changed rules every agent must follow | Spec Kit's `constitution.md` |
| **Track** | `tracks/<name>.md` | A living spec: what the system does *today* | OpenSpec's `specs/` |
| **Scout** | `scouts/<slug>/{proposal,design,tasks}.md` | A proposed change: why, how, and the work it implies | OpenSpec's `changes/` |
| **Bead** | `.beads/issues.jsonl` | One task in a dependency-aware graph | Beads |
| **Lore** | `lore/0001-<slug>.md` | A numbered architecture decision record | MADR |
| **Sprint** | `sprints/sprint-NN.md` | Scope plus token and USD budgets for a timebox | — |
| **Source** | `evidence/sources.jsonl` | A numbered, tiered provenance record for a claim | — |
| **Discrepancy** | `evidence/discrepancies.jsonl` | Two sources disagreeing; open until reconciled | — |
| **Gap** | `risk/gaps.jsonl` | A known risk or unproven assumption, with an owner | — |
| **Authority** | `authority/register.jsonl` | Cross-repo "which repo is canonical for this subject" | — |
| **Session** | `sessions/<agent>/<date>.md` | Dated, redacted narrative of what happened and why | — |
| **Trails** | `TRAILS.md` | Generated status strip | — |

## The den

`THE_DEN.md` is the supreme-law file: licensing allow/deny lists, the stack
rules, spec discipline, task discipline, budget discipline, and the named
anti-patterns an agent is expected to avoid by name (`scope creep`, `silent
assumptions`, `bloated diffs`, `unverified "it works"`, `closing on say-so`).

It changes rarely and deliberately. Edits to it are themselves a decision worth
a `lore/` record.

## Tracks vs scouts

The distinction that keeps specs from rotting:

- **`tracks/` describes the present.** One file per capability area. If the code
  matches it, it is accurate. When work ships, the track is updated.
- **`scouts/` describes a proposed future.** One folder per change, containing
  `proposal.md` (why), `design.md` (how, plus assumptions and rejected
  alternatives) and `tasks.md` (the checklist that maps to beads).

A scout that ships is folded into its track and archived. A repo where every
scout is open is a repo with a plan and no delivery; a repo with no scouts and
no changes is a repo nobody is working on.

## Beads: the task graph

A bead is one line in `.beads/issues.jsonl`:

```json
{"id":"bd-2c8de4","title":"Expose search in the CLI","status":"open",
 "deps":["bd-7f3a91"],"scout":"add-note-search","priority":"normal",
 "assignee":null,"created":"2026-12-08T02:14:38.507Z","updated":"2026-12-08T02:14:38.507Z"}
```

`deps` is what makes the graph useful: **readiness is derived**. A task is ready
when every id in `deps` is closed. `./bin/fox ready` is that query; it is not a
label someone remembered to update.

Statuses move through `open` → `in_progress` → `closed` (plus a hold state), and
closing can be gated by evidence, test results or scope — see
[guardrails](workflow.md#gates).

## Lore: decisions that supersede decisions

An ADR is written when a decision reverses or supersedes an earlier one, or when
a choice will be expensive to revisit. Not for every implementation detail.

Each record is numbered (`lore/0001-…md`), dated, and states context, decision,
consequences (including the bad ones) and the alternatives rejected. Because the
records age, `./bin/fox lore stale --days 90` lists the ones nobody has
confirmed recently, and `lore review <id>` records that they still hold.

## Evidence, gaps and authority

Three registers that answer questions "done" cannot:

**Sources** — for claims that could be wrong ("the cluster has three nodes",
"the backup runs nightly"). Each has an id and a precedence tier:

```
live_read  >  dated_result  >  audit_runbook  >  design_conversation  >  generated_illustration
```

A live read beats last month's screenshot; both beat something an agent recalled
from a design discussion.

**Discrepancies** — when two sources disagree, record the conflict rather than
silently choosing. It stays open until someone reconciles it, with the
resolution kept alongside.

**Gaps** — a known exposure: a risk, an unproven assumption, a missing capability.
It has a severity, an owner and a closure plan, and it is deliberately *not* a
task: a gap is information, a bead is a commitment.

**Authority** — when several repos could each claim to be the source of truth
for a subject, the register says which one wins, so an agent defers instead of
duplicating or contradicting.

## Sessions

`sessions/<agent>/<date>.md` is the narrative layer: what was attempted, what
was decided, what is still open. It complements `HANDOFF.md`, which is generated
and only describes state.

Sessions are not a place for secrets. Redaction happens on write, but the rule is
simple: if it is a credential, it belongs in a secret manager, not in Git.

## What FOX is not

- **Not a project management UI.** There is a terminal dashboard (`./bin/fox tui`)
  and an optional read-only Pages view; neither is required.
- **Not an agent.** It does not write your code; it makes the state an agent
  needs to write it well explicit.
- **Not a stack choice.** Nothing assumes a language, a cloud or a CI provider.
  The one runtime requirement is Node, because the CLI is a single Node script.
- **Not a lock server.** Claims are advisory and local; Git is the backstop.
