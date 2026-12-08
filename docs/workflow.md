# The loop

Six moves, each one editing files you can review:

```
propose → plan → claim → checkpoint → prove → wrap
```

Nothing in the loop is a service call, so it works the same in a terminal, in an
agent session, or in a pull request review.

## 1 — Propose

```sh
./bin/fox scout new add-note-search
```

Writes `scouts/add-note-search/proposal.md`, `design.md` and `tasks.md`.

The proposal states the why and the success criteria. The design states the
approach, the decisions with their rejected alternatives, and — importantly —
the assumptions. An assumption that is not written down is invisible to the next
session, which will then invent a different one.

`tasks.md` is the checklist that becomes beads. Keep each item small enough to
close in one sitting.

## 2 — Plan

```sh
./bin/fox bead-new --scope "src/**,test/**" \
    --require-test-first "Add keyword search to the notes store"

./bin/fox bead-new "Expose search in the CLI" --dep bd-7f3a91
```

Appends to `.beads/issues.jsonl`. Flags attach the guards at creation time:

| Flag | Effect |
|---|---|
| `--scope <glob,…>` | `scope check` flags staged files outside these paths |
| `--require-evidence` | `close` refuses without `--evidence` |
| `--require-test-first` | `close` refuses without `--test-evidence` |
| `--dep <id>` | Readiness waits for that task to close |

## 3 — Claim

```sh
./bin/fox ready            # tasks with every dep closed
./bin/fox claim bd-7f3a91  # take one
./bin/fox release bd-7f3a91  # put it back if you stop
```

Claiming records an assignee and re-installs the git hooks if they went missing
or stale, so enforcement is live whenever someone picks up work.

Claims are **advisory and local** — they coordinate within one checkout, not
across branches, worktrees or clones. That limitation is deliberate: a lock
server would be infrastructure, and the real backstop is Git.

## 4 — Checkpoint

```sh
./bin/fox checkpoint add-note-search step-2 ok
./bin/fox checkpoint add-note-search step-3 failed
./bin/fox resume
```

Long tasks die mid-way: context windows fill, sessions drop, someone closes the
laptop. A checkpoint records where the work actually stopped, so `resume` picks
up there instead of restarting from the proposal.

## 5 — Prove

```sh
./bin/fox close bd-7f3a91 --test-evidence "npm test -> 5 passed"
./bin/fox close bd-91b0ff --evidence "https://link-to-proof"
./bin/fox scope check        # usually wired to pre-commit
```

Closing is where most trackers quietly lie. FOX makes it a gate:

- a gated bead cannot close without satisfying its gate;
- `scope check` compares staged files against the claimed bead's `--scope`;
- `./bin/fox test` must pass before you commit;
- `--force` exists, is logged, and shows up in the record as an exception.

## 6 — Wrap

```sh
./bin/fox sync
./bin/fox handoff
./bin/fox session-log --agent claude-code "what I did" --todo "next step"
```

`sync` regenerates the derived documents — `TRAILS.md`, `REPO_MAP.md`, the sprint
digest, and the README status strip — from the files, so they cannot drift from
the truth. `handoff` writes one file summarising state for whoever picks this up.
The session log adds the reasoning that generated views cannot express.

## Gates

| Gate | Turned on by | Fails closed when |
|---|---|---|
| Evidence | `bead-new --require-evidence` | `close` has no `--evidence` |
| Test-first | `bead-new --require-test-first` | `close` has no `--test-evidence` |
| Scope | `bead-new --scope …` | a staged file is outside the scope |
| Secrets | git hooks (installed by claim/customize) | a staged or outgoing line looks like a key |
| Decision staleness | `lore stale --days 90` | a decision has not been reviewed in that window |
| Budget | `sprints/` + `fox.config.yaml#agile` | spend passes the degrade threshold |

One bead can carry several gates at once, or none. Gates are attached
per-task — nothing is enforced retroactively on work already in flight.

## When two agents collide

Two agents on two branches claim the same bead. Neither can see the other's
`.locks/` (that folder is local and gitignored), so both proceed. When the
branches merge, Git reports a conflict on `.beads/issues.jsonl`.

Resolve it deliberately:

1. Do **not** keep both sides — that produces a duplicated bead id.
2. Decide which claim survives; the other agent's work becomes a new bead or is
   merged into the winner.
3. `./bin/fox doctor` reports a duplicated id as a sign this happened.

This is the one place FOX chooses a conflict over a lock, and it is why the
claim is described as advisory rather than authoritative.

## When a hook rejects a commit

Read the message; it is one of: a secret-shaped line, a file outside the claimed
scope, or a failing test. Fix the cause.

The escape hatches exist for genuine false positives (`FOX_ALLOW_SECRET=1`,
`FOX_ALLOW_OUT_OF_SCOPE=1`) and they are visible in the pull request. Using them
as a routine is the anti-pattern the den names `closing on say-so`.

## Sprint cadence

A sprint file fixes the timebox, the goal, the committed beads and the budgets:

```md
# Sprint 01 — prove the loop
**Dates:** 2026-12-08 → 2026-12-21
**Budget:** 2,000,000 tokens · $25.00 · degrade at 80%

| ID | Task | Status |
|---|---|---|
| bd-7f3a91 | Add keyword search to the notes store | in progress |
```

At the degrade threshold the rule is to stop starting new work and report the
overrun in the sprint file — not to silently keep spending.
