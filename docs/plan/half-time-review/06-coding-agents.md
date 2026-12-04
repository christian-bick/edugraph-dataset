# 06 · Improvements for coding agents

Evidence levels are defined in the [index](README.md). The verifier confirmed five of the six
findings it examined in this area and partly confirmed A2; its corrections are applied. All
proposals here are non-intrusive.

As of 2026-12-04, A1 to A6, A8 and A9 are implemented. A7 stays in the
[gates backlog](04-gates-and-cli.md#g9--diagnostics-come-in-five-shapes-and-one-rule-id-is-wrong).

## A1 · About 34,000 tokens of mandatory reading before any task

`AGENTS.md` tells every agent to read `README.md` and `DOCS.md` first. Together they are
134,752 bytes, roughly 33,700 tokens, before any task-specific reference.

| Part of `DOCS.md` | Bytes | Share |
| --- | --- | --- |
| Section 3, script reference | 68,484 | 62% |
| Section 2, core concepts | 27,311 | 25% |
| Sections 1, 4, 5, 6 and 7 (overview, module structure, how-to, debugging, skills) | 14,733 | 13% |

Only about 4,000 bytes of the script reference are the execution lines an agent looks up. The
rest describes mechanisms, in 24 single-line paragraphs of more than 700 characters, the
longest 1,922. `README.md` lines 119–149 restate harness machinery that `AGENTS.md` assigns to
`DOCS.md`; five passages exist in both files.

`docs/README.md` already solves this problem for the authoring rules with a "which files to
load" table.

- **Proposal:** make the always-read core the five operative sections plus a one-line-per-command
  table, about 15 KB. Move the script internals to routed documents, for example
  `docs/scripts/`, and add them to the routing table by task: changing generation, changing
  validation, changing the explorer, releasing.
- **What the docs gate needs:** `src/lib/docs-validator.ts` (52–57) treats every other file
  under `docs/` as a rule reference that must have an Audit section, so the new folder needs
  its own role. Four citations of section 6 of `DOCS.md` must keep resolving.
- **Gain:** roughly 25,000–30,000 tokens per session, and mechanism text that is read when it
  is relevant. **Effort:** M.

**Implemented.** Sections 2 and 3 of `DOCS.md` and the harness-change table moved, text
unchanged, into nine [harness guides](../../README.md#which-files-to-load).
At that stage `DOCS.md` kept a summary of the concepts and a table naming every npm script, and went
from 136,855 to about 32,000 bytes. `README.md` lost the passages that restated the machinery.
The mandatory reading fell to about 60,000 bytes from 165,000: roughly 26,000 tokens less
per session. The docs gate has a guide role without an Audit section, fails for a guide that
[`docs/README.md`](../../README.md#which-files-to-load) does not link, and fails when the
command table and `package.json` name different scripts. The core exceeded the proposed 15 KB because it kept the
step-by-step guide and the debugging workflows. Contributors now reach the [command reference](../../commands.md)
and [content-authoring workflow](../../content-authoring.md) from the task index.

## A2 · The skills predate the labelling rollout

Four skills (`fix-spec`, `implement-spec`, `update-gen`, `update-view`) were last edited on
2026-09-28, three more before that. Since the baseline the repository gained two rules
(SPEC-12 and SPEC-13), six npm scripts and a new module anatomy
([02](02-labelling-rollout.md) L7). No skill cites the two rules.

- `check:affected` and `--affected` appear in no skill and no rule document, although the
  README recommends `--affected` as the normal path and `DOCS.md` calls `check:affected` the
  development delta gate.
- Six skills prescribe the full `npm run check` (16 mentions). The inner loops of four skills
  prescribe the unscoped `npm run test`: 1,075 files and about two minutes.
- `implement-spec` and `fix-spec` carry the same seven-command completion gate verbatim.
  `update-gen` and `update-view` carry a near-identical six-command block.

- **Proposal:** use `check:affected` and scoped test commands in inner loops, keep the full
  gate for completion, and move the shared completion block to one referenced place.
- **Caveats from the verifier:** the saving was not timed, and in these loops the tests run
  next to Docker generation and VQA, which dominate. `check:affected` compares the working
  tree with `HEAD` unless `--base` is passed, so a skill that commits as it goes must pass a
  base. The shared block has no home yet: section 6 of `DOCS.md` contains neither it nor
  `check:affected`.
- **Effort:** S.

**Implemented.** The four skills run `check:affected -- --base=<start-commit>` and scoped tests
in their inner loops, and the completion block lives once in
[the content-authoring workflow](../../content-authoring.md#inner-loop-and-completion-gate). Seven skills cite SPEC-12 or
SPEC-13 where a step deals with what the rule governs. A literal count found three mentions of
the full `npm run check` in three skills, not sixteen in six; all three are completion steps.

## A3 · Nothing tells an agent what to do after changing the harness

There are 21 version and epoch constants in 17 modules. A search for their names in `DOCS.md`,
`README.md`, `AGENTS.md` and the skills returns nothing. The documents mention
`--rebuild-graph` 24 times as something to remember, and no code path prints a hint. All ten
skills are about content; none covers a change to shared machinery.

- **Proposal:** a table (kind of change, constant, flag), a short harness-change skill that
  walks through it, and the guard in [05](05-delta-generation.md) D2.
- **Effort:** S.

**Implemented.** PR #8 added the machinery guard, a full-rebuild diagnostic and guidance for
identity bumps and graph resets. The table is in
[`docs/harness/harness-changes.md`](../../harness/harness-changes.md), and the `/update-harness` skill walks
through it. The search found 22 named constants in 18 modules; the difference from the count
above is `PLAYWRIGHT_VERSION`.

## A4 · The permission list is stale

`.agents/config.json` was last edited in August. Six of its 36 entries name scripts that no
longer exist (the `upload` and `sync` families). Sixteen existing scripts are missing, among
them `check:affected`, `test:integration`, `test:all`, `audit:label-architecture`,
`audit:label-dependencies` and `prune:stores`.

- **Proposal:** regenerate the list from `package.json`, and let the docs gate fail when the
  two diverge. **Effort:** S.

**Implemented.** The list names every script, by owner decision including the ones that delete
or rewrite files, and `check:docs` fails when it and `package.json` diverge.

## A5 · Scratch files have a rule and no structure

`AGENTS.md` sends scratch output to `temp/`. That folder now has 3,070 top-level entries: 255
directories and 2,815 loose files, about 500 of them throwaway scripts, the oldest from July.
Nothing prunes it.

Strays exist because Vitest's root is `src`: a relative path such as `temp/<task>/coverage`
passed to Vitest lands in `src/temp/`. Sixteen task folders are there today, hidden from
`git status` by the ignore rule. The `debug.log` in the repository root is written by
Chromium.

- **Proposal:** one folder per task, `temp/<task>/`; a note in `AGENTS.md` that tool paths
  given to Vitest resolve against `src`; an age-based `prune:temp` command.
- **Effort:** S.

**Implemented.** `AGENTS.md` carries the folder rule and the Vitest note. `npm run prune:temp`
previews by default and deletes with `--apply`. The first preview listed 3,019 entries (4.5 GiB)
as older than 14 days; nothing has been deleted yet.

## A6 · A mistyped flag changes the scope of an operation silently

**Implemented in PR #8 as item #2.** Repository scripts reject unknown options passed after
npm's `--` separator. [S6](01-harness-structure.md#s6--unknown-command-line-flags-are-silently-ignored)

## A7 · Diagnostics are good where rules exist and plain elsewhere

See [04](04-gates-and-cli.md) G9. Rule IDs appear in 74 gate messages, and 16 of 35 scripts
print the next command to run. Pipeline and machinery errors have no codes, only one script
offers `--json`, and `check` does not summarise which steps failed.

`npm run check` now lists failed steps. Shared diagnostic formats and entropy rule ownership
remain covered by the [gates backlog](04-gates-and-cli.md#g9--diagnostics-come-in-five-shapes-and-one-rule-id-is-wrong).

## A8 · `AGENTS.md` and reality disagree in three places

- It says unit-test coverage of all `lib` code is verified by `npm run test:coverage`. The
  coverage configuration includes only `generators/**/generator.ts`. (Measured.)
- A passing local `npm run check` is not the CI gate. CI also runs the build and `test:all`.
- `src/scripts/check-generator-coverage.ts` (line 16) tells the user to run `npm run test` to
  produce coverage data, but only `test:coverage` does.

Actual test discipline in `src/lib` is good: 107 unit and 8 integration test files, and only
six modules without a sibling test.

**Implemented.** `AGENTS.md` says that `test:coverage` gates generators only and gives the scoped
command for `lib` modules. The coverage check's hint names `test:coverage`. The CI statement is
part of the [completion gate](../../content-authoring.md#inner-loop-and-completion-gate).

## A9 · The script list has aliases and orphans

`package.json` has 46 scripts. `test:vqa` equals `validate:dataset`, and `map:standards` equals
`generate:standards-explorer`. `audit:scope-completeness`, `audit:dataset:report` and
`check:labels` are mentioned in no document or skill.

- **Proposal:** remove or mark the aliases, and document or delete the orphans. **Effort:** S.

**Implemented.** Both aliases are removed, and the three orphans are documented in `DOCS.md`.

## Deliberate choices to keep

- Skill directory names may differ from command names. Each skill declares its command in `SKILL.md`.
- The [contributor guide](../../README.md) introduces the architecture and routes authors to the rule references.
- Machinery stays outside automatic artifact identity. The proposals add a guard and a map;
  they do not move that line.
