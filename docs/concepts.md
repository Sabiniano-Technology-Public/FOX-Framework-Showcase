# Concepts

Each FOX term is the name of a file or folder in the repository. This page maps
the terms to those files.

## Why files

All state is Markdown, YAML, JSON or JSONL inside the repository. That choice has
three consequences:

- A change to the plan is a diff, with an author, a date and a review.
- A human or an agent can read the plan without running anything.
- Forking or archiving the repository carries the project history with it.

The trade-off is that concurrent edits collide in Git. FOX uses that merge
conflict as its coordination mechanism (see [workflow](workflow.md#when-two-agents-collide)).

## The vocabulary

| Term | File | Contents | Comparable convention |
|---|---|---|---|
| **Repo rules** | `THE_DEN.md` | Rarely-changed rules every agent follows | Spec Kit's `constitution.md` |
| **Track** | `tracks/<name>.md` | Current behaviour of one capability area | OpenSpec's `specs/` |
| **Scout (change proposal)** | `scouts/<slug>/{proposal,design,tasks}.md` | A proposed change: reason, approach, work | OpenSpec's `changes/` |
| **Bead (task)** | `.beads/issues.jsonl` | One task in a dependency graph | Beads |
| **Lore (decision record)** | `lore/0001-<slug>.md` | A numbered architecture decision | MADR |
| **Sprint** | `sprints/sprint-NN.md` | Scope plus token and USD budgets | — |
| **Source** | `evidence/sources.jsonl` | A numbered, tiered record of a claim's provenance | — |
| **Discrepancy** | `evidence/discrepancies.jsonl` | Two sources disagreeing; open until reconciled | — |
| **Gap** | `risk/gaps.jsonl` | A known risk or unproven assumption, with an owner | — |
| **Authority** | `authority/register.jsonl` | Which repository is canonical for a subject | — |
| **Session** | `sessions/<agent>/<date>.md` | Dated, redacted notes on what happened and why | — |
| **Trails** | `TRAILS.md` | Generated status summary | — |

## `THE_DEN.md` — repository rules

`THE_DEN.md` holds the rules: licensing allow/deny lists, stack constraints,
change and task discipline, budget discipline, and named anti-patterns (`scope
creep`, `silent assumptions`, `bloated diffs`, `unverified "it works"`).

It changes rarely. Changing a rule is itself worth a `lore/` record.

## Current specs vs change proposals

- **`tracks/` describes what exists.** One file per capability area. It is
  accurate when it matches the code, and it is updated when work ships.
- **`scouts/` describes a proposed change.** One folder per change, containing
  `proposal.md` (reason), `design.md` (approach, assumptions, rejected
  alternatives) and `tasks.md` (the checklist that becomes tasks).

When a change ships, its outcome goes into the track and the proposal folder is
archived. That keeps `scouts/` to work in progress.

## The task graph (`.beads/issues.jsonl`)

Each task is one line:

```json
{"id":"bd-2c8de4","title":"Expose search in the CLI","status":"open",
 "deps":["bd-7f3a91"],"scout":"add-note-search","priority":"normal",
 "assignee":null,"created":"2026-12-08T02:14:38.507Z","updated":"2026-12-08T02:14:38.507Z"}
```

Readiness is computed from `deps`: a task is ready when every id in `deps` is
closed. `./bin/fox ready` runs that query, so readiness is not a label someone
has to update by hand.

A task moves through `open` → `in_progress` → `closed`, with a hold state
available. Closing can be gated on evidence, a test result or file scope — see
[gates](workflow.md#gates).

## Decision records (`lore/`)

A decision record is written when a decision reverses an earlier one, or when a
choice would be expensive to revisit. Not for every implementation detail.

Each record is numbered (`lore/0001-…md`), dated, and states context, decision,
consequences (including the bad ones) and the alternatives rejected. Because the
records age, `./bin/fox lore stale --days 90` lists the ones nobody has
confirmed recently, and `lore review <id>` records that they still hold.

## Evidence, gaps and authority

Three optional registers cover questions that task status cannot answer:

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
It has a severity, an owner and a closure plan. Gaps are tracked separately from
tasks so that "known" is not confused with "scheduled".

**Authority** — when several repos could each claim to be the source of truth
for a subject, the register says which one wins, so an agent defers instead of
duplicating or contradicting.

## Sessions

`sessions/<agent>/<date>.md` records what was attempted, what was decided and
what is still open. It complements `HANDOFF.md`, which is generated and only
describes current state.

Session notes are redacted on write, but they are still committed: credentials
belong in a secret manager, not in Git.

## What FOX does not do

- **No project-management UI.** There is a terminal dashboard (`./bin/fox tui`)
  and an optional read-only Pages view; neither is required.
- **It does not write your code.** It records the state an agent needs to write
  it consistently.
- **No stack assumptions.** Nothing assumes a language, a cloud or a CI provider.
  The only runtime requirement is Node, because the CLI is a single Node script.
- **No lock server.** Claims are local and advisory; Git is what coordinates
  branches.
