# Per-image lens supervision

[Issue #31](https://github.com/christian-bick/edugraph-dataset/issues/31) asks how
to penalize spurious dividend and divisor labels. **Activate a lens wherever
the dataset guarantees complete annotations for that family.** In those domains,
an empty gold set is a valid answer. The classifier can score every member of
an active lens without a list of negative labels.

The [twelve-lens audit](lens-supervision-audit.md) is complete. Changes to
annotation rules, gold and classifier supervision remain proposals.

## Why the current behavior occurs

[Dataset coverage](../../src/validation/label-dependencies.ts) determines which
annotations an author must supply. The [released contract](../harness/release.md#srcscriptsvalidate-label-lensests)
activates a classifier lens from the presence of a gold member. These mechanisms
already agree for a strictly required, nonempty lens. They cannot currently
express an active lens with zero correct members.

Two real CCSS validation questions illustrate the distinction. The saved
Q4_K_M output contains `SingleDigitDivisor` on both. Both scored as exact
because the evaluator ignored the absent divisor lens.

| Task | Released width annotation | Desired behavior once the domain is complete |
| --- | --- | --- |
| [1 + 2](https://huggingface.co/datasets/christian-bick/edugraph-exercises/blob/v0.40.0-01/validation/arithmetic-ops-pairs/1-OA-C-6-fluency-ea8845c2_arithmetic-ops-pairs_operations-boxes_inst-0_mode-Q.png) | SingleDigitLargestOperand | The active divisor lens is empty. The extra divisor fails exact match. |
| [16 ÷ 4](https://huggingface.co/datasets/christian-bick/edugraph-exercises/blob/v0.40.0-01/validation/arithmetic-ops-pairs/3-OA-C-7-compute-within-100-8d00ae1e_arithmetic-ops-pairs_operations-vertical_inst-0_mode-Q.png) | TwoDigitLargestOperand | Supply TwoDigitDividend and SingleDigitDivisor. Both predicted role widths are correct. |

The shared width check accepts either existing annotation. Simply scoring both
roles on the current rows would penalize the correct division prediction too.
The first proposed change is to complete the annotations for the division
cases, then activate both roles throughout the same direct arithmetic domain.

## Target contract

For each rendering, combine the lenses present in its final gold with the lenses
whose complete coverage is guaranteed by the reviewed task domain. The dataset
computes that union using resolved Areas, the verified selection and the actual
view. Predictions never influence activation.

| Lens active? | Explicit members in gold | Training and scored evaluation |
| --- | --- | --- |
| Yes | One or more | Compare the exact set. Missing or extra members are errors. |
| Yes | None | Every prediction in that lens is an error. |
| No | None | Ignore the lens for that image. |
| No | One or more | Invalid export. Supplied lenses always remain active. |

An active empty set is valid only when the domain contract establishes that
the task has no claim in that family. If the task requires a nonempty answer,
missing gold fails dataset validation. If coverage is unresolved, keep an
absent lens inactive. An exemption, a failed trigger or incomplete provenance
cannot certify an empty set. Keep invalid contexts and contradictions blocking.

These outcomes carry the information requested in #31. The proposed release
needs only active lens IDs alongside the existing catalog and gold. Keep the
reason and supporting rule IDs in the audit. No separate negative annotations
or second set of mathematical rules in Python is needed.

## Work in order

### 1. Establish which domains are complete

- [x] Audit the twelve lenses against both standards, the pinned physical union,
  removal tests and the saved CCSS predictions. Record the [baseline and limits](lens-supervision-audit.md).
- [ ] For each proposed domain, document which operation, number kind, operands
  and learner action it covers, when a nonempty answer is required, and which
  exemptions apply. Reuse the [Area boundary](../../src/validation/label-dependency-activation.ts)
  for extending supervision. Preserve supplied labels even outside it.
- [ ] Review the following dispositions with the dataset owner. Use the
  [policy inventory](../harness/checks.md#human-approval-for-policy-changes)
  to identify the precise declarations, checks, tests and references affected
  before editing the rules. Keep unreviewed domains on current behavior.

| Lenses | Evidence and proposed follow-up |
| --- | --- |
| `numberKind`, `sign`, `zero` | Keep LD-NUM-01 and the algebra exemptions. Test the 12 cases where removing the whole numeric group disables its own check. Review the deferred jug and shape tasks separately. Check fractional and decimal refinements under SPEC-13. |
| `operandCount` | Preserve the direct Area requirements. Review the 14 count-only triggers and 252 others that rely on a supplied width. Add independent triggers only for tasks that establish an operand count. |
| `range` | Classify the 97 advisory omissions by owner and assessed quantities. Preserve the accepted overflow exception. Do not score unresolved omissions as empty. |
| `base` | Keep LD-POSITIONAL-01 and LD-DECIMAL-01. Review omitted decimal evidence and the 3,218 eligible voluntary annotations before broadening coverage. |
| `numberRepresentation`, `referenceFrames` | Review the word problem, fraction bars and shared whole in the audit. Establish representation and frame requirements from the task. Correct incomplete supplied families before extending either domain. |
| `smallestOperandDigits`, `largestOperandDigits` | Keep the roles independent. Identify where the assessed operands fix each width. A supplied largest width leaves smallest open until its own contract is complete. |
| `dividendDigits`, `divisorDigits` | Start with the bounded arithmetic domain below. A generic width cannot satisfy an obligation for either specific role. |

### 2. Complete one arithmetic domain end to end

Start with direct, single-step operations on two integers where the learner finds
the result. The [pair generator](../../src/generators/arithmetic/arithmetic-ops-pairs/spec.ts)
with [boxes](../../src/visuals/views/operations/operations-boxes/checklist.md) or
[vertical calculations](../../src/visuals/views/operations/operations-vertical/checklist.md)
provides 134 candidate renderings with just one operation Area. All currently
supply only largest width. These counts describe the current snapshot.

| Operation | Train | Validation | Expected dividend and divisor sets after review |
| --- | ---: | ---: | --- |
| Addition | 52 | 12 | Both empty |
| Subtraction | 30 | 4 | Both empty |
| Multiplication | 16 | 0 | Both empty. Add a test fixture for the missing validation case. |
| Division | 16 | 4 | Both widths required and supplied |

- [ ] Verify every admitted configuration and both modes. Prove the operation
  and direct result task from the complete selection and view contract. A single
  Area match, module name or missing literal Division cannot establish this.
- [ ] Repair division annotations at their owner. Establish the most precise
  justified width for each role under [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces)
  and [SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
  Check the supported draws when widths can vary. Reject missing required roles,
  spurious supplied roles and labels that contradict the selected task.
- [ ] Verify that dropping either required width fails even with a largest width
  present. Inject a divisor into a direct addition and require rejection. Prove
  the two example predictions above receive the intended feedback. Review all
  existing positive cases against the domain before enabling it.
- [ ] Treat gold repairs separately from the export. Predict and measure effects
  on draws, metadata, QA inputs and the evidence pin using the
  [harness guide](../harness/harness-changes.md). Preserve atomic splits and
  image identities wherever the underlying task is unchanged. Review any churn
  before accepting a new baseline.

### 3. Check boundaries before expanding

- [ ] Verify partial quotients and integer standard algorithms as distinct
  division contexts. Keep LD-SYMBOLIC-WIDTH-01 effective. Cover known-fact
  derivation, inversion, mixed operations, specialized Areas, fractions,
  decimals and symbolic tasks with separate fixtures.
- [ ] Review the 98 measurement divisions separately. Their generator promises a
  divisor across 74 integer-only, 12 mixed integer/fraction and 12 decimal rows.
  A missing dividend may still be meaningful. Preserve the supplied divisor
  without treating omitted dividends as known empty.
- [ ] Include the 55° + 75° diagram as an outside-domain control, the eight
  out-of-scope partial-quotients positives, and the multiplication pair with
  different range annotations in question and solution. Do not derive coverage
  from the other rendering or a curriculum alias.

### 4. Export and verify the agreed mask

- [ ] Keep declarations in `src/validation/`, contracts in `src/types/` and
  evaluation in `src/lib/`. Reuse the existing dependency evaluation, coverage
  and registry. Preserve the distinction between supplied lenses and the final
  supervision set. Carry the result from the physical audit to the
  [eligible release selection](../../src/lib/evidence-release.ts) before compact
  metadata drops the resolved context.
- [ ] Propose a versioned `lens-supervision.json` with one row per public
  `(split, file_name)` and sorted unique `active_lens_ids`. Use `train` and
  `validation` and deterministic path order. Keep the existing metadata shape
  and lens catalog. Preserve the original scoring of legacy releases.
- [ ] Bind the revision, source SHA, locked ontology, catalog checksum, supervision
  policy digest and sidecar checksum in public release metadata. Include the
  domain declarations, exemptions and evaluator version in that policy digest.
  Validate both staged copies against the audited decisions and metadata before
  sealing the [release receipt](../../src/lib/release-receipt.ts). Reject unknown
  IDs, suppressed positives, duplicate, missing or extra rows, stale pins and
  byte mismatches.
- [ ] Add colocated tests and measure library coverage. Run the affected checks,
  full tests, documentation and evidence checks, strict dependency and dataset
  audits for CCSS and KMK, and split and churn reports. Regenerate the sidecar
  twice from one pin and compare bytes. The export alone should leave images,
  public rows, bindings and QA inputs unchanged.
- [ ] Complete the [local rehearsal](../harness/release.md#rehearse-a-release).
  Hand back the schema, example release, shared fixtures with expected masks,
  and counts by split, lens, state, view and mode with failures, advisories
  and rule IDs. Demonstrate scoring using just the catalog, explicit labels
  and active IDs. Leave classifier adoption, retraining, inference filtering,
  publication and deployment to their respective owners.
