# Half-time review of the generation harness (interim)

**Status: interim conclusion, 2026-12-03.** No code was changed. The review covers the harness
(`src/lib`, `src/scripts`, `src/types`, `src/validation`, configuration, CI, agent tooling), not
the dataset content. "Recent changes" means everything since the labelling rules were adopted on
2026-10-26 (history chapters 008 to 013).

## Bottom line

The harness is sound, and most of its complexity carries real guarantees. The review found no
reason to rewire it. It did find a small number of specific, high-value gaps:

1. **Delta generation loses most of its benefit whenever a type file changes.** Twelve of the
   last 45 delta generations re-rendered all 4,884 images because a file under `src/types/` had
   changed, in one case a doc comment. See [05](05-delta-generation.md), D1.
2. **`--affected` reports "clean" after a harness change.** The clean-exit check looks only at
   authored inputs, so the documented duty to remember `--rebuild-graph` has no mechanical
   backstop, although one would cost about 26 ms. See [05](05-delta-generation.md), D2.
3. **The fast test loop can drop from 117 s to under a minute** with configuration and naming
   changes alone. See [03](03-test-performance.md).
4. **`npm run check` can drop from about 84 s to an estimated 35–50 s**, and every CLI script
   starts 1.6 s faster with a lean Vite configuration, which is measured. See
   [04](04-gates-and-cli.md).
5. **The labelling rollout left scaffolding behind** that can now retire, and one policy that is
   assembled and evaluated twice. The gain is coherence more than speed. See
   [02](02-labelling-rollout.md).
6. **Coding agents pay about 34,000 tokens of mandatory reading per session**, and the skills
   were not updated for the rollout. See [06](06-coding-agents.md).

## How far to trust each statement

Every finding carries one of three evidence levels:

| Level | Meaning |
| --- | --- |
| **Measured** | Timed or counted by running the code during this review. |
| **Checked** | Reported by a reviewer with file and line evidence, then re-read in the code by the review lead. |
| **Reported** | Reported by a reviewer with file and line evidence, without a second reading. |

An independent verifier then tried to refute the reviewers' main findings. It finished for four
of seven areas: checks and CI, agent ergonomics, modules and tests, and the labelling rollout.
Of the 26 findings it examined it refuted none, confirmed 13 and partly confirmed 13. Its
corrections are applied in the sections and marked there; most of them reduce a claimed gain.
The pass did not finish for the three other areas: graph observation, generation with store
and render, and matching with catalog loading. Their findings in
[01](01-harness-structure.md) S2 to S5, [04](04-gates-and-cli.md) G4 to G6 and
[05](05-delta-generation.md) remain "Reported" unless a section says "Checked".

Treat "Reported" items as well-founded leads. Re-check the cited lines before acting on one.

## Ranked suggestions

Non-intrusive means: can be added incrementally, with no change to sample identity, seeds,
fingerprints, graph or manifest schema, store layout, CLI flags, rule IDs or cache keys.

| # | Suggestion | Kind | Effort | Evidence | Section |
| --- | --- | --- | --- | --- | --- |
| 1 | Warn or auto-rebuild when harness files changed since the last graph | non-intrusive | S | Checked | [05](05-delta-generation.md) D2 |
| 2 | Reject unknown CLI flags in one shared parser | non-intrusive | S | Checked | [01](01-harness-structure.md) S6 |
| 3 | Fix the unit-tier glob, disable isolation in the fast loop, re-tier four `src/lib` tests, split the 66 s file | non-intrusive | S | Measured | [03](03-test-performance.md) T1–T4 |
| 4 | Lean Vite config for CLI scripts; run `check` steps concurrently and in one process | non-intrusive | S–M | Measured for the config, estimated for `check` | [04](04-gates-and-cli.md) G1–G2 |
| 5 | Make `spec.ts` cheap to import; stop instantiating all generators for matching-only commands; memoise capability hashes | non-intrusive | S | Reported | [04](04-gates-and-cli.md) G4–G6 |
| 6 | One selection-inspection function, one evaluation per subject, cached evaluator maps | non-intrusive | S–M | Partly confirmed; modest gain | [02](02-labelling-rollout.md) L1 |
| 7 | Retire rollout scaffolding in one cleanup pass | non-intrusive | M | Confirmed | [02](02-labelling-rollout.md) L2 |
| 8 | Document the new module anatomy and widen the coverage gate to it | non-intrusive | S–M | Reported | [02](02-labelling-rollout.md) L7 |
| 9 | Split the mandatory docs into a small core and routed references; update the skills for `check:affected` | non-intrusive | M | Reported | [06](06-coding-agents.md) A1–A2 |
| 10 | Replace the import of one generator's identity rule into the harness with a registry | non-intrusive | S–M | Checked | [01](01-harness-structure.md) S1 |
| 11 | Wire `report:splits` into the release job; fix the rule-ID mislabel; derive the `check:affected` mapping from import closures | non-intrusive | S–M | Checked in part | [04](04-gates-and-cli.md) G7–G9 |
| 12 | One persistent page pool for rendering | non-intrusive if pixels stay identical | M | Reported | [05](05-delta-generation.md) D4 |
| 13 | Exclude type-only imports from the render closure | **intrusive** (one full re-render) | M | Checked | [08](08-intrusive-options.md) I1 |
| 14 | Consolidate the manifest at the next schema bump | **intrusive** (schema) | M | Reported | [08](08-intrusive-options.md) I2 |

## Strengths to preserve

- One dependency graph owns invalidation for pixels, VQA records and coverage, and it explains
  every invalidation through direct edges.
- `git-observation.ts` is already the single shared primitive behind both the dataset and the
  coverage fast paths. The suspected duplication between them does not exist.
- The source scanners are syntax-tree based, not regular expressions, and 74 gate messages carry
  stable rule IDs.
- Catalog-wide gates are tested against fixtures, so the unit tests mostly do not repeat them.
- Structural sample identity, transactional publication and the train-before-validation order
  held up under every reading.
- Failure reports already print replay commands, which is exactly what an agent needs.

## What this interim version does not cover

- The independent refutation pass covered four of seven review areas (see above).
- Canonical generation in Docker was not timed, so rendering gains in D4 and D5 are structural
  arguments without a measured saving.
- CI wall-clock was read from the workflow files, not measured.
- External tools were assessed from the installed versions and local experiments. Nothing was
  verified against current upstream releases; [07](07-external-tools.md) marks those items.
- `src/types/problems.ts` (6,375 lines, 22 commits since the baseline) was not assessed for a
  per-family split.
- The standards explorer and the VQA evaluator were read only where they touch the graph.

## Files

| File | Content |
| --- | --- |
| [01-harness-structure.md](01-harness-structure.md) | Structure and coherence of the core harness |
| [02-labelling-rollout.md](02-labelling-rollout.md) | What the labelling rollout added and what it left behind |
| [03-test-performance.md](03-test-performance.md) | Test execution, measured |
| [04-gates-and-cli.md](04-gates-and-cli.md) | Repository checks, CLI start-up, catalog loading, CI wiring |
| [05-delta-generation.md](05-delta-generation.md) | Remaining potential in graph-based delta generation |
| [06-coding-agents.md](06-coding-agents.md) | Documentation, skills, diagnostics and scratch hygiene for agents |
| [07-external-tools.md](07-external-tools.md) | External tools and platform features: adopt, consider, reject |
| [08-intrusive-options.md](08-intrusive-options.md) | The few larger changes that would pay for themselves |

## Suggested order

1. **Safety and speed, a day or two:** rows 1 to 4. They are small, independent and make every
   later change cheaper to verify.
2. **Rollout cleanup:** rows 5 to 8 and 10, as one pass per area with `report:churn` after each.
3. **Agent ergonomics:** rows 9 and 11.
4. **One planned rebuild:** rows 13 and 14 together, so the dataset pays for a single
   authoritative reconstruction.
