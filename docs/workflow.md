# The loop

Six steps, each editing files you can review:

```
propose → plan → claim → checkpoint → close → sync
```

Every step is a CLI command that edits a file, so the loop works the same in a
terminal, in an agent session, or in a pull request review.

## 1. Propose a change

```sh
./bin/fox scout new add-note-search
```

Writes `scouts/add-note-search/proposal.md`, `design.md` and `tasks.md`.

The proposal states the reason and the success criteria. The design states the
approach, the decisions with their rejected alternatives, and the assumptions.
An assumption that is not written down is not visible to the next session.

`tasks.md` is the checklist that becomes tasks. Keep each item small enough to
finish in one sitting.

## 2. Plan the tasks

```sh
./bin/fox bead-new --scope "src/**,test/**" \
    --require-test-first "Add keyword search to the notes store"

./bin/fox bead-new "Expose search in the CLI"
```

Appends one JSON object to `.beads/issues.jsonl`. Flags attach guards at
creation time:

| Flag | Effect |
|---|---|
| `--dep <id>[,<id>]` | The task is not ready until every listed id is closed |
| `--scope <glob,…>` | `scope check` lists staged files outside these paths |
| `--require-evidence` | `close` refuses without `--evidence` |
| `--require-test-first` | `close` refuses without `--test-evidence` |
| `--owner <name>` | Records an owner on the task |

`--dep` writes the `deps` array on the task line:

```json
{"id":"bd-2c8de4","title":"Expose search in the CLI","deps":["bd-bea1a7"],"status":"open", ...}
```

`./bin/fox ready` then leaves that task out until `bd-bea1a7` is closed.

## 3. Claim a task

```sh
./bin/fox ready            # tasks with every dep closed
./bin/fox claim bd-7f3a91  # take one
./bin/fox release bd-7f3a91  # put it back if you stop
```

Claiming records an assignee and re-installs the Git hooks if they are missing or
out of date.

Claims are local to one checkout. They do not coordinate across branches,
worktrees or clones; Git handles that.

## 4. Record progress

```sh
./bin/fox checkpoint add-note-search step-2 ok
./bin/fox checkpoint add-note-search step-3 failed
./bin/fox resume
```

Long tasks get interrupted: context windows fill, sessions drop. A checkpoint
records which step finished, so `resume` can report it instead of restarting
from the proposal.

## 5. Close against evidence

```sh
./bin/fox close bd-bea1a7 --test-evidence "npm test -> 5 passed"
./bin/fox close bd-91b0ff --evidence "https://link-to-proof"
./bin/fox scope check        # also run by the pre-commit hook
```

Closing behaviour:

- a gated task cannot close until its gate is satisfied;
- `scope check` compares staged files against the claimed task's `--scope`;
- `./bin/fox test` should pass before you commit;
- `--force` overrides a gate and is written to the task record.

## 6. Regenerate and hand off

```sh
./bin/fox sync
./bin/fox handoff
./bin/fox session-log --agent claude-code "what I did" --todo "next step"
```

`sync` regenerates the derived documents — `TRAILS.md`, `REPO_MAP.md`, the sprint
digest, the dashboard data and the README status block — from the repository
files. `handoff` writes `HANDOFF.md`, a summary of current state. The session log
records reasoning that the generated files do not contain.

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

The message names one of three causes: a secret-shaped line, a file outside the
claimed scope, or a failing test. Fix the cause.

The overrides exist for false positives (`FOX_ALLOW_SECRET=1`,
`FOX_ALLOW_OUT_OF_SCOPE=1`) and appear in the pull request. Using them routinely
removes the check.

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
