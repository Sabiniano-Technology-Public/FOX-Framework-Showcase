# Adopting FOX

FOX is adopted into a repository you already have. It is additive: nothing of
yours is removed, and every change lands on one branch you can review.

## Requirements

- `git`
- Node.js 18 or newer (`node --version`)

Nothing is installed globally, no packages are fetched, and no service is
configured.

## What bootstrap does

```sh
node /tmp/fox/bin/fox bootstrap .            # plan only, writes nothing
node /tmp/fox/bin/fox bootstrap . --apply    # apply on branch fox/bootstrap
```

The plan lists every path with one of six verbs:

| Verb | Meaning |
|---|---|
| **Add** | A new FOX file, safe to create |
| **Append a marked block** | You already have the file (README, AGENTS.md, .gitignore); FOX's text is added between `FOX:…:START/END` markers, your content is kept |
| **Merge** | Structured config (for example `.claude/settings.json`); your entries are preserved |
| **Link** | An existing OpenSpec `openspec/changes/` becomes FOX's `scouts/`, so you do not get two folders describing the same thing |
| **Keep yours** | The file exists and FOX will not touch it |
| **Skip — needs your attention** | FOX will not decide this for you; the plan says why |

Then it commits once, installs the git hooks, and runs `doctor` and `test`
inside your repo. If your own pre-commit hook rejects the commit, the result says
so and the changes stay staged on the branch — FOX does not bypass your hooks.

## Why a branch

FOX never works on your default branch. `fox/bootstrap` is one commit, so
adoption is a pull request like anything else: review the diff, merge it, or
delete the branch and forget about it.

## Importing work you already have

Your existing tracker does not need to be abandoned by hand.

```sh
curl … | sh -s -- --yes --import-tasks TODO.md --import-gaps GAPS.md
```

| Flag | Reads | Produces |
|---|---|---|
| `--import-tasks <file.md>` | `- [ ]` / `- [x]` checklists and tracker tables with id-like cells | Beads with status, owners and ids kept |
| `--import-gaps <file.md>` | A table of Gap / Consequence / Closure | Entries in `risk/gaps.jsonl` |

The original files are read, never modified. Already on OpenSpec? Your
`openspec/changes/` is linked as `scouts/` rather than duplicated.

## Upgrading

Re-run bootstrap later. FOX-owned files are refreshed **only where you have not
edited them**; anything you changed is listed under Skip and left alone. That is
the whole upgrade model: your edits win, and the report says what was skipped.

## Undo

```sh
node /tmp/fox/bin/fox bootstrap . --undo
```

Removes what FOX added, strips the marked blocks (restoring your files
byte-for-byte), uninstalls the hooks and restores any hook it chained. Imported
data and FOX files you edited are kept and listed — undo is not allowed to delete
work that is yours.

## Multi-agent setup

```sh
./bin/fox mcp setup
```

Writes ready-to-copy MCP configs into `mcp/configs/` for Claude Code, Cursor,
Gemini CLI, OpenCode/Roo, Codex and Continue.dev — all pointing at the same
zero-dependency stdio server, so every agent uses the same tools against the same
state instead of shelling out with different guesses.

`AGENTS.md` is mirrored to `CLAUDE.md`, `GEMINI.md`, `QWEN.md`,
`.windsurfrules`, `.github/copilot-instructions.md` and `.junie/guidelines.md`
by `./bin/fox sync`, so the rules cannot drift per tool.

## Optional status dashboard

`./bin/fox pages on` publishes a read-only GitHub Pages view of the repository's
state. It is off by default; nothing in the loop depends on it.

## A sensible first week

| Day | What to do |
|---|---|
| 1 | Adopt on a branch, read `THE_DEN.md`, edit `fox.config.yaml` (licensing, budgets, agents) |
| 2 | Write one `tracks/` file for the capability you understand best |
| 3 | Import your existing checklist into beads; close anything already done with evidence |
| 4 | Propose one small change as a scout; take it through claim → close |
| 5 | Run `./bin/fox sync`, read `TRAILS.md`, and adjust the rules that annoyed you |

By the end of the week the repo answers "what is planned, what is blocked, what
is proven, and who decided what" without anyone being asked.

## What FOX will not do

- **It will not review your code.** It makes the state reviewable.
- **It will not lock across machines.** Claims are local and advisory; Git's
  merge conflict on the task graph is the real coordination.
- **It will not host anything.** Files in Git, a single Node script, and your
  own CI is the whole footprint.
- **It will not decide your architecture.** It makes the decision, and its
  rejected alternatives, a numbered record instead of a memory.

## Getting the framework

The tour in this repository describes the model; the CLI, its test suite and its
own governance data live in the framework repo:

**[xgrayfoxss21/FOX-Framework---Focus-Orchestration-eXecution](https://github.com/xgrayfoxss21/FOX-Framework---Focus-Orchestration-eXecution)**

Its `README.md` is the quickstart and `BOOTSTRAP.md` is the playbook an agent
follows when you hand it the link.
