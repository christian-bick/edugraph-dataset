# 02 · What the labelling rollout added and what it left behind

Evidence levels are defined in the [index](README.md). Baseline: `2e08f365`, the last commit
before 2026-10-26. Since then 88 commits touched the harness directories: 144 files, about
9,800 lines added and 400 removed. Roughly half of the added lines are tests.

The lens identity and restriction-label fixes are in PR #8. The cleanup branch implements L1, L2, L5 and L7. [Identity corrections](08-intrusive-options.md#i4--two-identity-corrections-to-schedule-with-the-same-rebuild)

## The mechanisms that now shape a sample's labels

| Mechanism | Owner | Runs | Version constant |
| --- | --- | --- | --- |
| Invariants and schema parameters | each module's `spec.ts` | matching, then before generation | `MATCHING_POLICY_EPOCH` in `matching.ts` |
| Inferred labels | `src/lib/inferred-labels.ts` | before generation, per draw | none of its own |
| Final-annotation projection | `src/lib/final-annotations.ts` | after resolution and inference | `GENERATION_PIPELINE_VERSION` in `dataset-manifest.ts` |
| Dependency graph and activation | `src/validation/label-dependencies.ts`, `label-dependency-activation.ts`, compiled by `src/lib/label-dependencies.ts` | generation, checks, stored-row audits, merge | graph 2, activation 1, compiled graph 1, `EVALUATOR_VERSION` 10 |
| Coverage policy | `src/validation/label-dependency-coverage.ts` | with the dependency gate | 3 |
| Lens catalog | `src/validation/label-lenses.ts`, `src/lib/label-lenses.ts` | final-set checks and export | catalog 1, release schema 1 |
| Audit report | `src/lib/label-dependency-audit.ts` | `audit:label-dependencies` | report schema 4 |

The design is coherent: one policy function, `assessLabelDependencyCoverage`, decides. The
findings below concern how it is called and what was kept from the migration.

## L1 · One policy, two assemblies, and every subject evaluated twice

**Partly confirmed by the verifier; this text includes its corrections.** The gain here is
coherence. The runtime gain is unmeasured and probably small.

- The loop that enumerates selections and resolves their annotations is written twice:
  `standards-validation.ts` (44–62) and `label-dependency-inspection.ts` (57–78). The two
  reach the same verdict and differ only in reporting: the first throws on a pending case, the
  second records it and the summary turns it into a failure.
- `buildLabelDependencyAudit` evaluates every subject (`label-dependency-audit.ts` 151–153).
  `summarizeLabelDependencyCoverage` then evaluates every subject again through a second,
  module-level evaluator (`label-dependency-coverage.ts` 92–93). Dataset validation and merge
  use only the summary, and the grouped findings of the first pass are discarded.
- Stored rows receive the final-annotation check twice. The results are de-duplicated, so
  this costs time and produces no duplicate failure.
- `merge-dataset.ts` (126–133) calls the inspection once per source standard. With one
  standard today the repetition is hypothetical.
- `createLabelDependencyEvaluator()` has no memoised default. One construction costs about
  0.43 s. The time goes into validation, the ontology-derived ancestry and capability maps and
  the policy hash, not into compiling the graph.
- The audit report `temp/label-dependencies/ccss/audit.json` is 59.5 MB for a result of two
  findings and no strict failure. Its `subjects` array is 34 MB.

Step 7 of `check` is not redundant with step 5: it is the only place where the repository
check covers stored samples.

- **Proposal:** one selection-inspection function used by both entry points. Evaluate once and
  pass the assessments on. Cache the ontology-derived maps per ontology context, which helps
  the default evaluator and custom graphs alike.
- **Gain:** 10–13 s of summed test time from the evaluator cache, mostly in
  `label-dependency-inspection.test.ts`. Not the 40 s first reported: most other calls pass
  custom graphs.
- **Decided on 2026-12-03:** the full report stays. A compact default would be easier to read,
  but the documented report contract keeps satisfied subjects in `audit.json`, and the owner
  keeps that contract.
- **Kind:** non-intrusive. **Effort:** S–M.

## L2 · Migration scaffolding that can retire

**Confirmed by the verifier with small corrections, which are applied below.** Each item was
needed to move safely from the old policy to the new one. The migration is accepted, so each
now costs reading time and test time without protecting current behaviour.

| Item | Where | Remaining users |
| --- | --- | --- |
| Frozen contract `label-dependency-contract.v1.json` (264 lines) | `src/lib/fixtures/` | two tests; one of them also asserts current behaviour (18 eligible operand widths), so keep that assertion when the fixture goes |
| Evaluator accepts both the authored and the compiled graph shape | `label-dependencies.ts` 298–305 | 41 test call sites in three `src/lib` test files; production passes nothing |
| `resolvePairCapabilities`, a second final-label assembly | `generation.ts` 545–570 | five test call sites in three files |
| `exclusions`: typed, compiled, validated and evaluated | `label-dependencies.ts` | the policy list is empty; 19 test mentions |
| Single-valued switches such as `requireArea: true` and `completeness: 'owner-contract'` | types and lens catalog | one admissible value each |
| Fallback for rows without `resolved_areas` | `label-dependency-audit.ts` 72 | unclear: the field is always written today, but the verifier could not establish that no stored row lacks it. Check the store before removing. |
| Compiled-graph validation runs twice per construction | `label-dependencies.ts` 150 and 305 | — |
| `semanticSnapshots` option with a 46-line fallback walk | `dataset-manifest.ts` 518–563 | none: a second verifier found that no caller passes the option, so the fallback is unreachable |
| Legacy transaction API | `dataset-output.ts` | its own test only (Checked) |

A related pattern shows up in the tests. 871 tests whose title contains "old", "original",
"legacy", "former" or "historical" take 146 s, a fifth of the unit loop. They prove that a
migrated generator still covers what its predecessor covered. One of them embeds a
re-implementation of the pre-migration generator as its oracle.

- **Proposal:** remove the table's items in one pass.
- **Decided on 2026-12-03:** retention proofs get a sunset rule. They are kept until the first
  release after their migration and deleted then.
- **Kind:** non-intrusive. **Effort:** M.

### Cleanup verification

The strict CCSS audit before and after the cleanup covered the same 5,409 admitted selections
and 4,884 stored samples. All subject assessments and findings matched, including the two
report-only range omissions. The full report still contains every subject. The provenance hashes
now describe the evaluator policy and locked ontology. Validation and merge reuse each subject's
assessment without constructing the offline report.

The evaluator now consumes one compiled policy shape. The current policy tests cover all
18 eligible operand widths. The released lens catalog still records the owner completeness
contract for each family. Stored rows from earlier generations still need Area recovery from
their recorded plan and final labels. The store scan found 159,814 such rows in retained CCSS shards
and four in the historical performance-smoke fixture, so the reader retains that fallback.

## L3 · Inferred labels serve one generator, by a recent decision

**Corrected by the second verifier.** `inferredLabels` has exactly one production declarer,
`arithmetic-patterns`. The first version of this review read that as a leftover and asked
whether the mechanism could retire. The verifier found the opposite: the declaration was
added on 2026-12-01 in commit `66b395da`, with a SPEC-12 justification in the spec (lines
47–49). It is the newest use of the mechanism, not the last one.

- The core machinery is 191 lines in three pieces, and 16 non-test files reference it. The
  ownership call on every draw is a no-op for every other generator.
- Of the 5,409 audited selections, 48 belong to this generator, and 14 gain a label through
  the rule: ten gain `ThreeOperands`, four gain `ThreeOperands` and `FourOperands`.
- Converting the rule into an ordinary profile would make those labels requestable
  capabilities and change the plan alternatives of the generator.

The mechanism is not a retirement candidate. One question remains for the owner: should those
operand-count labels be requestable on pattern tasks? If so, a profile is the right form, and
the mechanism would then be without a user.

## L4 · Twenty-one version constants and no map

**Confirmed by the verifier.** Version and epoch constants are spread over 17 modules. None of their names
appears in `DOCS.md`, `README.md`, `AGENTS.md` or the skills. `DOCS.md` carries five separate
instructions of the form "rebuild the graph after adopting this machinery". `EVALUATOR_VERSION`
changed in nine commits during the rollout, yet its hash reaches only reports under `temp/`.
Generation is bound to the label policy through one manually edited string,
`GENERATION_PIPELINE_VERSION`.

- **Proposal:** one table in `DOCS.md`: kind of change, constant to bump, flag to pass. The
  guard in [05](05-delta-generation.md) D2 makes the table a fallback, not the only defence.
- **Kind:** non-intrusive. **Effort:** S.

## L5 · A hand-maintained source list feeds a hash that nothing reads

**Corrected by the second verifier.** `label-dependency-inspection.ts` (32–44) hard-codes 30
source paths and hashes them (45–46) into the audit's `policy_hash`. The list is a curated
set, not a closure: it omits 28 of the 47 files in the audit's runtime import closure, and it
includes 8 files the audit never imports.

Nothing reads the hash. `label-dependency-audit.ts` writes it into the audit report (193, and
205 for the Markdown form) under `temp/`. No gate, cache or manifest consumes it. The first
version of this review called the list a fourth change-impact mechanism; it has no impact to
track.

The real exposure is a different one. `inspectLabelDependencies` also runs in
`merge-dataset.ts` (128) and `validate-dataset.ts` (459), and it digests each listed file with
a bare `readFileSync`. Renaming or deleting any of the 30 files makes the audit, the merge and
the validation throw.

- **Proposal:** drop the source part of the hash. Keep the evaluator policy hash and the
  ontology. Check first whether a test asserts on the value.
- **Kind:** non-intrusive. **Effort:** S.

## L6 · Content-facing helpers and content-named tests in `src/lib`

**Partly confirmed by the verifier.** `fraction-claims.ts`, `whole-number-notation.ts`,
`canonical-range-labels.ts` and `canonical-numeric-range.ts` are used almost only by content:
the last one by about 400 generator files and one `lib` module. They are a content kit living
beside pipeline machinery. Twelve `src/lib` test files import content modules. About five of
them are harness tests that use real content as fixtures, which is fine. The other seven test
content, among them `ccss-integer-facts.it.test.ts` and
`measurement-line-plot-identity.test.ts`.

- **Proposal:** name the kit in the documentation and move content-named tests beside the
  content they test. A physical move of the helpers is not worth 400 import edits.
- **Kind:** non-intrusive. **Effort:** S. Low priority.

## L7 · The module anatomy changed and the rules still describe the old one

**Confirmed by the verifier.** Every one of these file kinds first appeared after the baseline:

| File kind in `src/generators` | Count |
| --- | --- |
| `domain.ts` | 30 |
| `numeric-domain.ts` | 27 |
| `domain.test.ts` | 24 |
| `range-profile.ts` | 21 |
| `range.it.test.tsx` | 15 |
| `projection.it.test.ts` | 13 |

No rule document, history chapter or skill mentions them. IMPL-4 still lists four files per
generator module. IMPL-5 allows only `helpers.ts` at category level, while 106 non-test files
now live directly in category directories. An agent creating a module today must infer the
convention from neighbours.

The coverage gate has drifted with it. It includes only `generators/**/generator.ts`. In the
63 directories that have a domain or profile file, `generator.ts` holds 4,640 lines and the
sibling logic outside the gate 5,258. One generator file is 22 lines long; its three domain
files hold 252.

- **Proposal:** describe the anatomy in `docs/implementation-generator.md` under new rule IDs:
  which file owns what, how its tests are named, which tier they belong to. Widen the coverage
  include to all non-test generator sources.
- **Caveat from the verifier:** thresholds apply per file, and a wider include makes the gate
  depend on the domain proof tests. Do a dry run of `test:coverage` with the wider include
  before changing the gate.
- **Kind:** non-intrusive. **Effort:** S–M. This is the main "consistent structure" item of the
  review.

**Cleanup implementation.** The proof tier, generator rule IDs IMPL-G9 and IMPL-G10,
and the per-file coverage gate now cover the domain and profile structure. A dry run of the
wider gate identified three files below threshold. Those files contained an obsolete arithmetic
sampler, unused width rules and a generator-side grid renderer with no callers.
The current canonical triple sampler and the visual grid renderer retain their behavioral
tests. The widened gate passed across 574 generator sources using the existing per-file
thresholds of 85% statement coverage and 60% branch coverage.

## L8 · Range and planning tests repeat the same scaffold

**Partly confirmed by the verifier, and smaller than first reported.** 91 test files assert
that `findSchemaFallbackContractIssues(schema)` is empty, although the
`check:generator-view-specs` gate runs the same function over every schema. 66 files build the
same ad-hoc module descriptor, 90 call `planModelCompatibility`, 102 call
`generatePlannedDraw`, and 40 assert that planned and direct configuration agree.

The verifier compared two of these files line by line. They share about ten lines; the rest is
module-specific. A shared contract helper would need six or more callbacks, so the realistic
saving is about ten lines per file. The 91 duplicated assertions cost milliseconds each.

- **Proposal:** two small helpers (the module descriptor and the planned-equals-direct
  assertion) and removal of the 91 assertions the gate already makes. This is tidying, not a
  speed-up.
- **Kind:** non-intrusive. **Effort:** S. Low priority.
