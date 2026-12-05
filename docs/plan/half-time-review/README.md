# Half-time review of the generation harness

The review concluded on 2026-12-03. It covers the generation harness (`src/lib`, `src/scripts`,
`src/types`, `src/validation`, configuration, CI and agent tooling). The review baseline starts
with the adoption of the labelling rules on 2026-10-26 (history chapters 008 to 013).

## Implementation progress

As of 2026-12-04, [PR #8](https://github.com/christian-bick/edugraph-dataset/pull/8) contains
items **#1–9 and #22**, including the review follow-ups. The canonical CCSS regeneration and
artifact checks are tracked separately. The cleanup branch addresses **#10–16**, and the contributor
guides cover **#17**. Items **#18–21** remain in the [backlog](../README.md#half-time-harness-review).
The implemented changes are summarized in [Safer, faster dataset generation and development checks](../../history/014-generation-safety-and-performance.md).

### Migration cleanup verification

The canonical CCSS rebuild rendered 208 images across 15 pairs. The changes reached the two
triple generators, two numerical-expression generators whose proof reference changed, and
fraction-tenths-equivalence. All 4,884 PNG digests matched the previous schema-10 snapshot.
The only changed row field was the stored generation plan for 196 samples. Sample keys,
annotations, seeds, attempts and VQA keys matched in both splits.

Two algebra images already lacked current VQA records on the baseline. Fresh reviews for
that question and solution passed. The strict cache audit covered all 4,884 samples,
and the union merge and split checks passed. The split report found zero leakage and zero
within-split task redundancy.

## Bottom line

At the review baseline, most of the harness complexity carried real guarantees. The review
identified six areas for targeted improvements:

1. **`--affected` reports "clean" after a harness change.** The clean-exit check looks only at
   authored inputs, so the documented duty to remember `--rebuild-graph` has no mechanical
   backstop, although one would cost about 26 ms. See [05](05-delta-generation.md), D2.
2. **An edit to a type file re-renders every image, and most rendering so far went there.**
   Of the 183 stored delta generations, 79 had a type file under `src/types/` among their
   changed roots, 75 of them `problems.ts`. All 79 re-rendered the whole dataset: 190,252
   images, 87% of all image rendering the store records. The other changes in those runs
   explain 29,085 of them. The fix needs two steps, not one: the matcher reads `problems.ts`
   as data, so its union membership must get an identity of its own before the file can leave
   the source closures. See [05](05-delta-generation.md), D1.
3. **The fast test loop can drop from about two minutes to about one.** Running without
   per-file isolation alone gave 61–62 s against 127 s. Eight files failed across three such
   runs, so the change needs an isolated project for mocks and a per-file seed reset first. In
   CI the test suite is 80% of an 8–10 minute validation job. See
   [03](03-test-performance.md) and [04](04-gates-and-cli.md), G11.
4. **`npm run check` takes 72 s warm and about 90 s without a type-check cache**, which is the
   CI case. An estimated 40–45 s is reachable. A lean Vite configuration saves 2.4–2.9 s on
   each light script, measured with identical output. See [04](04-gates-and-cli.md).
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

An independent verifier then tried to refute the reviewers' main findings in all seven review
areas. Of the 46 findings it examined it refuted none, confirmed 25 and partly confirmed 21.
Its corrections are applied in the sections and marked there. Most of them reduce a claimed
gain, and several replace a proposal with a smaller one. Sections say "confirmed by the
verifier" or "partly confirmed" where this pass covered a finding.

A second pass examined the two assumptions behind the larger proposals and the four findings
the first pass had skipped. Its results changed the review in four places:

- It refuted the assumption that every type file can leave the source closures. `problems.ts`
  cannot, until its membership data has an identity ([05](05-delta-generation.md) D1).
- It found that no test pins the complete dependency graph ([05](05-delta-generation.md) D9).
- It corrected the framing of three findings: the per-entry hashes
  ([05](05-delta-generation.md) D7), inferred labels and the audit's source list
  ([02](02-labelling-rollout.md) L3 and L5).
- The review lead then replayed all 183 stored plans. This raised the measured cost of
  type-file edits from a modest share to most of the image rendering on record.

In the same pass, measurements replaced the estimates for CI, `npm run check` and the test
loop, and the external-tool claims were checked against upstream documentation.

Treat the remaining "Reported" items as well-founded leads. Re-check the cited lines before
acting on one.

## Ranked suggestions

Non-intrusive means: can be added incrementally, with no change to sample identity, seeds,
fingerprints, graph or manifest schema, store layout, CLI flags, rule IDs or cache keys.

The table was re-ranked on 2026-12-03, after the second verification pass and the owner
decisions. Its order is the suggested order of work, and the [plan index](../README.md)
carries one backlog entry per row.

| # | Suggestion | Kind | Effort | Evidence | Section | Progress |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Warn or auto-rebuild when harness files changed since the last graph | non-intrusive | S | Checked | [05](05-delta-generation.md) D2 | In PR |
| 2 | Reject unknown CLI flags in one shared parser | non-intrusive | S | Checked | [01](01-harness-structure.md) S6 | In PR |
| 3 | Fix the unit-tier glob; run the fast loop without isolation, after moving the `vi.mock` files into an isolated project and resetting the seed per file; re-tier four `src/lib` tests; split the 66 s file | non-intrusive | S–M | Implemented unit loop measured at 65 s, down from 131 s | [03](03-test-performance.md) T1–T4 | In PR |
| 4 | Lean Vite config for CLI scripts; run `check` steps concurrently and in one process | non-intrusive | S–M | Local `npm run check` measured at 42 s, down from 106 s | [04](04-gates-and-cli.md) G1–G2 | In PR |
| 5 | Count the images that are affected only through type files | non-intrusive | S | Measured on the stored plans | [05](05-delta-generation.md) D1 | In PR |
| 6 | Pin the complete dependency graph of the manifest fixture in a golden snapshot; delete the dead fallback | non-intrusive | S | Confirmed | [05](05-delta-generation.md) D9 | In PR |
| 7 | Write the generation manifest as compact JSON | non-intrusive | S | Measured: indentation is 23% of 51 MB | [05](05-delta-generation.md) D3 | In PR with #9 |
| 8 | Give problem-type membership an identity, then exclude runtime-inert files from the closures | **intrusive** (one full re-render and rematch) | M and M | 4,982 fewer closure references across 529 models; all 372 compatible pairs preserved | [08](08-intrusive-options.md) I1 | In PR · rollout pending |
| 9 | Consolidate the manifest at the schema bump, once the freshness gate reports removed pairs and pairs without rows; land the two identity corrections and the cheap `spec.ts` imports with the same rebuild | **intrusive** (schema and capability hashes) | M | 33.26 MB projected generation record; legacy log round-tripped and CCSS match plans preserved | [08](08-intrusive-options.md) I2, I4; [04](04-gates-and-cli.md) G4 | In PR · rollout pending |
| 10 | Memoise capability hashes during matching | non-intrusive | S | Confirmed | [04](04-gates-and-cli.md) G6 | Implemented |
| 11 | One selection-inspection function, one evaluation per subject, cached evaluator maps | non-intrusive | S–M | Partly confirmed; modest gain | [02](02-labelling-rollout.md) L1 | Implemented |
| 12 | Retire rollout scaffolding in one cleanup pass | non-intrusive | M | Confirmed | [02](02-labelling-rollout.md) L2 | Implemented |
| 13 | Drop the hand-maintained source list from the audit hash | non-intrusive | S | Corrected by the second verifier | [02](02-labelling-rollout.md) L5 | Implemented |
| 14 | A proof tier for catalog-wide tests, and a sunset rule for retention proofs | changes what `npm run test` means; decided | S–M | Measured | [08](08-intrusive-options.md) I3 | Implemented |
| 15 | Document the new module anatomy and widen the coverage gate to it | non-intrusive | S–M | Confirmed; dry-run the gate first | [02](02-labelling-rollout.md) L7 | Implemented |
| 16 | Replace the import of one generator's identity rule into the harness with a registry | non-intrusive | S–M | Confirmed | [01](01-harness-structure.md) S1 | Implemented |
| 17 | Split the mandatory docs into a small core and routed references; update the skills for `check:affected` | non-intrusive | M | Confirmed for the docs; partly for the skills | [06](06-coding-agents.md) A1–A2 | Done |
| 18 | One shared entropy rule for generators and views, cited by the scanner in place of IMPL-4 | changes a rule ID; decided | S | Confirmed | [04](04-gates-and-cli.md) G9 | Pending |
| 19 | Wire `report:splits` into the release job; derive the `check:affected` mapping from import closures | non-intrusive | S–M | Confirmed | [04](04-gates-and-cli.md) G7–G8 | Pending |
| 20 | Shard `test:all` over two CI jobs and run `check` as a parallel job | non-intrusive | S | Timings measured; savings estimated | [04](04-gates-and-cli.md) G11 | Pending |
| 21 | Try the native TypeScript compiler for `check:types` | non-intrusive | S | Documented upstream; not tried locally | [07](07-external-tools.md) | Pending |
| 22 | Count render work, then one persistent page pool for rendering | non-intrusive if pixels stay identical | S, then M | 16 byte-identical native fixture PNGs; 20 to 6 navigations with two workers | [05](05-delta-generation.md) D4 | In PR · canonical verification pending |

## Owner decisions

The owner decided four open questions on 2026-12-03. The sections carry the same decisions.

| Question | Decision | Section |
| --- | --- | --- |
| How far to go against type-file re-rendering | The full fix, early: the counter and the graph snapshot now, then membership identity and reduced closures in one planned rebuild, before the rollout cleanup | [08](08-intrusive-options.md) I1 |
| Proof tests in the inner loop | Catalog-wide proofs move to a tier that runs in CI and before a release. Retention proofs are deleted after the first release that follows their migration | [08](08-intrusive-options.md) I3 |
| Default content of the label-dependency `audit.json` | The full report stays, as the documented contract says | [02](02-labelling-rollout.md) L1 |
| Rule for unseeded entropy | One shared rule covers generators and views; the scanner stops citing IMPL-4 | [04](04-gates-and-cli.md) G9 |

One question is still open and belongs to content work, not to the harness: whether the
operand-count labels that `arithmetic-patterns` infers should be requestable on pattern tasks
([02](02-labelling-rollout.md) L3).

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

## What this review does not cover

- Canonical full-render timing remains pending. [D4](05-delta-generation.md#d4--rendering-creates-a-browser-context-for-almost-every-small-batch)
  records native fixture parity and work counts. The historical store records full runs at 820–960 s.
- External tools were checked against upstream documentation on 2026-12-03. TypeScript 7 and
  knip were not tried locally; [07](07-external-tools.md) says so where it matters.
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

## Rollout and remaining work

The original rollout checklist for #1–9 and #22 is recorded below. A full schema-10 baseline
was already available locally when the migration cleanup began. The cleanup comparison above
covers the delta from that baseline.

1. Finish reviewing [PR #8](https://github.com/christian-bick/edugraph-dataset/pull/8).
2. Publish the schema-10 baseline with one unfiltered canonical generation across both splits
   (`npm run generate:dataset -- --spec=ccss`). This rolls out the dependency changes and page
   pool together.
3. Record the render and shard-reuse counters and check pixel digests for samples with unchanged
   render inputs. Review VQA cache churn before release. A repeat full run on identical inputs
   should write zero shards.
4. Continue with the remaining ranked items in the [plan index](../README.md#half-time-harness-review).
   Rows 18–21 cover the remaining gates, CI changes and compiler trial.

### Identical-input CCSS replay

On 2026-12-05, `npm run generate:dataset -- --spec=ccss` ran without filters in the
canonical Docker renderer at source `c44704f0`. It started from the complete schema-10
baseline used for `v0.37.0-03`, generation
`3a8a10de62e53abd5f9731ffdf939f22c7da2528b0dfad9e45a7cd5d312a96c6`. The input check
confirmed identical graph inputs, and the renderer, ontology provenance and pipeline hashes
matched the baseline. Matching reused all 2,024 tuples with zero target scans.

| Measure | Result |
| --- | --- |
| Full render | 4,884 images, zero failures, 327.14 s reported generation time |
| Render pool | 4 contexts, 4 pages and 346 render navigations, plus 337 preflight navigations |
| Immutable store | 529 shards reused, zero new shards and zero image bytes added |
| Physical inventory | The same 24,251 shard directories before and after the replay |
| Output identities | Identical shard references and all 4,884 image digests and VQA input keys |
| Split audit | 3,982 train and 902 validation rows, with no leakage or configured-task redundancy |
| Strict VQA audit | 4,884 of 4,884 images had exact passing cache coverage |

The local pointer advanced to `54dbde25578915433ef707cd6caf24dda5cc7167caffe440d1f215b797bc1715`.
Its metadata records the replay time, source revision and execution plan. The dependency graph
matched the baseline with zero changed roots and all 23,880 nodes reused. The split coverage
warnings and the three same-label duplicate-image groups matched the existing baseline.
