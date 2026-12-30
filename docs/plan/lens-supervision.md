# Per-image lens supervision

[Issue #31](https://github.com/christian-bick/edugraph-dataset/issues/31) asks when a classifier
can safely count an absent family of labels as negative. The dataset would make that decision
once per released rendering. The first candidates are dividend and divisor digit counts.
This plan proposes rules for review. No new rule has been approved or activated.

## What the current evidence shows

The [issue baseline](https://github.com/christian-bick/edugraph-dataset/tree/7c736069ebee5a0e33cb6cb87bc9283919aba59c)
is the CCSS release `v0.40.0-01`. At [039366b7](https://github.com/christian-bick/edugraph-dataset/commit/039366b7f2a8acfab85c253b7ed73a5d9402cdce)
the lens registry, dependency rules, evaluator and catalog export are unchanged.
CCSS and KMK now share physical samples. The counts below come from the manifest verified
against [the committed pin](../../data/release/shared-evidence.sha256) `b39d0486…`,
using ontology 0.40.0, the existing Area evaluator and explicit catalog membership.

- The union has **7,396 renderings** across 6,028 training and 1,368 validation rows.
  That gives 88,752 decisions at twelve lenses per row. Only 7,393 PNG digests are distinct.
- Selecting CCSS through its bindings and repeating the issue's validation filter gives
  **514** rows with Addition, Subtraction or Multiplication, no literal Division and neither
  role width. **50** fall outside the Area boundary. The **464** eligible rows still need
  evidence that no division role can apply. These counts describe gold annotations only.
- The [55° + 75° question](../../cache/vqa-validation/dataset-ccss/angle-arithmetic.jsonl)
  (`4.MD.C.7-unknown-angles~addd94b2`, validation, instance 0) resolves to Addition,
  AdjacentAngles and AngleCalculation. The two Geometry Areas put it outside the boundary.
  Both absent widths should stay `unobserved`.
- Of 18 renderings with both widths, eight fall outside the boundary. All 18 keep both
  observations. Another 98 supply just the divisor width. Requiring both for every division
  would reject valid one-role annotations.
- The training pair `5.NBT.B.5-multiplication-standard-algorithm~71786b7e`, instance 0,
  gives a real test for independent modes. The question supplies `NumbersSmaller1000000`.
  The solution omits range. Expect `observed` for the question and `unobserved` with
  an advisory finding for the solution.

## Proposed decisions

Keep [SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence)
for supplied labels. Determine independently whether any member can apply to the assessed
task and whether an active obligation requires a member. Evaluate exclusions even when
gold is present so that contradictions surface.

| Released state | Evidence on a valid rendering | Training and scored evaluation |
| --- | --- | --- |
| `observed` | At least one explicit catalog member | Score the exact gold subset against the whole family |
| `inapplicable` | A reviewed rule proves that no member can apply in this eligible context | Score every member as negative |
| `unobserved` | No supplied member and no such proof | Ignore the whole family |

Reject invalid context, conflicts, a proof contradicting gold or a requirement, and missing
enforced annotations before exporting. Keep selection omissions and range findings advisory.
Never fill a gap with an inferred label. A failed trigger, an exemption or missing provenance
cannot justify a negative. Preserve valid observations everywhere.

### Review all twelve lenses

Counts are renderings with at least one member, by official split. For every row below,
an optional omission stays `unobserved` unless an approved exclusion applies.

| Catalog ID | Train | Validation | Current evidence and proposed treatment |
| --- | ---: | ---: | --- |
| `numberKind` | 3,974 | 930 | Keep LD-NUM-01 and LD-FRACTION-01. Missing refinements do not exclude the family. |
| `numberRepresentation` | 3,116 | 722 | No general rule proves the absence of a representation. |
| `base` | 3,180 | 762 | Keep LD-POSITIONAL-01 and LD-DECIMAL-01. Other contexts can still use a base. |
| `range` | 3,385 | 800 | Keep LD-NUM-01 advisory for range and preserve LD-ALGEBRA-RANGE-01. |
| `sign` | 3,512 | 840 | Keep LD-NUM-01, LD-ALGEBRA-POLARITY-01 and LD-SIGN-CONFLICT-01. |
| `zero` | 3,434 | 816 | Keep LD-NUM-01, LD-ALGEBRA-POLARITY-01 and LD-ZERO-CONFLICT-01. |
| `operandCount` | 2,602 | 626 | Keep LD-OPERANDS-01. An inactive obligation leaves operand count open. |
| `smallestOperandDigits` | 914 | 236 | LD-OPERANDS-02 accepts several roles. No separate exclusion proposed. |
| `largestOperandDigits` | 1,296 | 324 | Same general obligation. A smallest width says nothing about a largest width. |
| `dividendDigits` | 16 | 2 | Review the addition exclusion and integer division obligation below. |
| `divisorDigits` | 100 | 16 | Review those two rules and the divisor-only measurement contract. |
| `referenceFrames` | 174 | 42 | LD-FRAME-CONFLICT-01 rejects conflicting claims. Silence leaves frame use open. |

### First rules to review

Use the [existing boundary](../../src/validation/label-dependency-activation.ts). At least
one resolved Area must be under Arithmetic or IntuitiveMathematics, and all must be under
one of those two branches or FormalMathematics. Require complete provenance for exclusions.
The IDs below are provisional.

| Context | Proposed decision and evidence |
| --- | --- |
| Direct, single-step addition of two integers | **LS-ADD-01** would exclude both roles. Start with the [pair generator](../../src/generators/arithmetic/arithmetic-ops-pairs/spec.ts) selecting only addition and a direct result view such as `operations-boxes` or `operations-vertical`. Verify the selected operation, complete Area set, number kind, operand count and view contract in both modes. These two views provide 52 train and 12 validation candidates with Addition as the sole Area. |
| Integer [partial quotients](../../src/generators/arithmetic/multi-digit-division/spec.ts) and [standard algorithm](../../src/generators/arithmetic/standard-algorithm-division/spec.ts) | **LD-DIVIDEND-01** and **LD-DIVISOR-01** would each require their own width in eligible, non-exempt integer contexts. Recognize both algorithm Areas explicitly. They sit under IntegerStrategies. Partial-quotients rows also carry Multiplication, Subtraction and Modulo without literal Division. |
| [Measurement word problems](../../src/generators/measurement/measurement-word-problems/spec.ts) selecting division | **LD-DIVISOR-02** would require only the divisor width for this operation profile. Its contract selects SingleDigitDivisor for all 86 integer and 12 decimal examples. An absent dividend remains unobserved. |
| Other division, known-fact derivation, inverse tasks, mixed operations, symbolic expressions, fractions and decimals | No new role requirement or exclusion by default. Keep existing obligations and any explicit members. The [decimal algorithm](../../src/generators/arithmetic/standard-algorithm-decimal-division/spec.ts) shares DivisionStandardAlgorithm with the integer case. A general operand width cannot establish either division role. |

An `areaWithin` match proves that one Area qualifies. It cannot prove the whole task is
addition. Review every admitted configuration, including views that ask for a missing
operand. Use the named modules as fixtures. Where existing selectors cannot express the
proof, add a typed condition on the verified operation and task contract. Avoid guessing
from module names or conditioning a requirement on the very width it tests.

Test every exclusion against all known positives, even outside the boundary, and record
overlaps before filtering. Require zero contradictory decisions. Leave unproven cases
open. Consider direct subtraction and multiplication separately after the addition pilot.

## Implementation sequence

1. **Agree on the rules and preserve the baseline.** Refresh the counts on the implementation
   base using [eligible bindings](../../src/lib/evidence-manifest.ts). Record a witness,
   counterexample and rule ID for each proposed decision. Run the
   [policy inventory](../harness/checks.md#human-approval-for-policy-changes) with the proposed
   paths and obtain explicit owner approval for the specific obligations, exclusions,
   rejection criteria and reference edits before changing them. If a candidate contradicts
   existing evidence, report the rows for review and keep the rule inactive.
2. **Implement one shared decision function.** Keep declarations in `src/validation/`,
   contracts in `src/types/` and evaluation in `src/lib/`. Reuse the
   [dependency evaluator](../../src/lib/label-dependencies.ts), structural ancestry,
   [coverage checks](../../src/lib/label-dependency-coverage.ts) and
   [lens registry](../../src/lib/label-lenses.ts). Keep `activeLensIds` presence-only.
   Add dividend and divisor selectors separately from LD-OPERANDS-02 and extend
   LD-SYMBOLIC-WIDTH-01 to the role obligations. Use the same validation for generation,
   stored samples and release. Keep reviewed exclusion evidence separate from obligations.
3. **Project the eligible union once.** Reuse [stored row inspection](../../src/lib/label-dependency-inspection.ts)
   with the final labels, full `resolved_areas` and verified selection for that rendering.
   Retain whether legacy context was reconstructed. Carry decisions from the physical audit
   into [publishSharedRelease](../../src/lib/evidence-release.ts) before compact metadata
   drops the context. Join by physical identity, then emit one row per public
   `(split, file_name)`. Map `val` to `validation`. Keep aliases, duplicate PNG bytes,
   independent solution draws and reused question content covered without duplicating rows.
4. **Stage and verify the release files.** Use the contract below in
   [release preparation](../../src/lib/release-preparation.ts). Validate the serialized
   output against the audited decisions and both metadata files before sealing the
   [receipt](../../src/lib/release-receipt.ts). Check identical bytes in the local Hugging
   Face and GitHub staging trees. Keep the standalone standards graph export independent
   of generated images.
5. **Hand back the evidence.** Supply the documented schema, a small cross-language fixture
   with expected masks, a local release sample and a deterministic audit. Update the dataset
   card, README, label architecture and relevant harness guides. Refresh the label-policy
   reference after approved declaration changes. Classifier ingestion, retraining, inference
   filtering, publication and deployment stay outside this handover.

## Proposed release files

- `lens-supervision.json` contains `schema_version: 1` and a `rows` array ordered by
  official split then UTF-8 path. Each row has `split`, `file_name` and `lens_supervision`,
  a map from every catalog ID in stable order to one of the three states. Keep
  `metadata.jsonl` and `label-lenses.json` compatible with current consumers.
- `lens-supervision-manifest.json` publishes the schema version, repository, immutable
  revision, source SHA, locked ontology version, split counts, SHA-256 of the exact catalog
  bytes, supervision policy digest and sidecar SHA-256. Derive the policy digest from
  the coverage and catalog identities, normalized applicability rules including IDs,
  exemptions and evaluator version. The private release receipt alone cannot supply
  these pins to classifiers.
- Consumers normalize short labels to catalog IRIs and apply the state table without
  ontology traversal. Older revisions retain presence-only masking. A release declaring
  supervision with missing or inconsistent files fails validation.

## Verification and handover

- [ ] Add colocated tests and measure coverage for each changed library. Exercise every
  proposed rule, both missing widths independently, a generic width in place of a required
  role, optional omissions, mixed and purely formal Areas, exemptions, incomplete provenance,
  the angle control, out-of-scope positives and different question and solution annotations.
- [ ] Reject unknown or missing lenses, invalid states, contradictions, duplicate keys,
  missing or extra rows, incorrect splits, altered catalog or policy pins and stale checksums.
  Verify shared CCSS/KMK images appear once and distinct paths with matching bytes survive.
- [ ] Run `npm run test:all`, `npm run check:affected -- --base=<start-commit>`,
  `npm run check:docs` and `npm run check -- --require-evidence`. Follow the
  [harness guide](../harness/harness-changes.md) for reconciliation and offline audits
  of both standards. Expect unchanged bindings, image bytes, splits, public metadata
  and QA inputs. Investigate any change before proceeding.
- [ ] Produce the export twice from the same pin and compare exact bytes and checksums.
  Run the [offline preparation and verification](../harness/release.md#rehearse-a-release)
  with approval for any required full reconstruction. Keep the audit under
  `temp/lens-supervision/`. Report counts by split, lens, state, view and mode, failures,
  advisories, positive overlaps and examples traceable to image keys and rule IDs.
- [ ] Reproduce fixture masks using only the catalog, explicit labels and released states.
  Include observed, all-negative and ignored families in one example. Verify that labels
  outside the catalog retain their ordinary treatment.
