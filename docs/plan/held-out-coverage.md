# Held-out coverage and content diversity

**Status: future work, deferred.** Diagnose why implemented labels and views lack validation
examples, then choose targeted allocation or content improvements. This plan does not schedule
generation, change the split policy, or reopen completed annotation consolidation.

## Known baseline

The recorded December 2026 accepted split and a read-only report on **2026-12-02** have the
same coverage totals:

| Measure | Observed value |
| --- | --- |
| Rows | 3,982 train / 902 validation |
| Matched target/generator/view tuples | 2,024; all have training evidence |
| Validation allocation | 521 allocated / 451 represented; 70 unrealized |
| Views without validation samples | 180 of 337 |
| Labels without validation samples | 129 of 412 |
| Split integrity | No cross-split content leakage or within-split configured-task redundancy |

The allocator targets **25% of tuples**, not rows; the observed validation row share is 18.5%.
Tuple, view and label gaps overlap and must not be added together. Associations can provide
evidence for several targets without creating additional images.

The historical accepted record is available locally in
`temp/quantity-profile-repair/production-check-accepted.log`; the release-recovery generation
was `0cb63691166a3ebee89e31b5f2edaf39992143cdf7ef4e4af23bc9bf79b4d339`.
At the read-only review, `out/dataset-ccss/current.json` instead referenced
`bcddb27108b02ffe87d3eeb94661705756d1a438b1687af3ca9293aed030e91b`.
Its matching split totals do not establish release acceptance or identity with the earlier
snapshot. Pin and refresh the baseline when this work starts.

Available examples help direct the investigation:

- **No allocation:** algebra covariation, expression writing, equation modelling and inequality
  views appear with training rows but no tuple selected for validation.
- **Allocated but unrealized:** several shape construction/composition and unit-share routes
  were allocated validation slots but produced no retained validation evidence.
- **Missing labels with training support:** `VisualRecognition` has 88 training rows, `Circle`
  60, `ShapeNaming` 38, `Triangle` 34, `Estimation` 20, and `Modulo` and `PhysicalRuler` 16 each.
  These counts show where coverage is absent; they do not prove why it is absent.

## Investigation

- [ ] **Freeze one snapshot and inventory every gap.** Record source revision, ontology,
  generation identity and allocation settings. Run `npm run report:splits -- --spec=ccss`.
  Its display caps each list at twelve entries; obtain the complete lists through the existing
  [split-report analysis](../../src/lib/split-report.ts), using rows and persisted matching
  plans from the same immutable snapshot. Keep investigation outputs under `temp/`.
- [ ] **Join coverage to owners.** For each uncovered label/view, identify its target tuples,
  generator, view, declared mathematical domain, allocation and retained sample associations.
  Separate tuples absent from validation allocation from allocated tuples with no evidence.
- [ ] **Classify causes with evidence.** Inspect generation records, deduplication decisions
  and finite domains rather than inferring a cause from missing rows. Distinguish:
  no allocation; an unexecuted/training-only slot; retry or generation failure; deduplication
  against another retained task; exhausted admissible mathematical content; and an inherently
  singleton task. Record unresolved causes explicitly until established. A finite domain is
  not necessarily exhausted, and retry exhaustion alone does not prove a singleton.
- [ ] **Produce a gap ledger.** Each entry should contain the affected labels/views and exact
  tuples, baseline counts, cause and evidence, whether independent content exists, and a
  recommended disposition. Group shared causes so one repair is not counted once per label.

The [reporting command](../../src/scripts/report-splits.ts) deliberately does not infer causes
from absence. Preserve that distinction between observed coverage and diagnosed explanation.

## High school evaluation follow-up

- [ ] Use the first K–12 release as a baseline to measure how many genuinely distinct tasks
  each high school competency offers. Compare a view-only label prediction baseline with
  predictions from exercise content. Assess a view-held-out split before revising the
  published allocation. [High school release](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-01) ·
  [Dataset review](https://github.com/christian-bick/edugraph-dataset/pull/26)

## Decisions before implementation

Prioritize broad, useful competencies and feasible independent examples. Choose the smallest
intervention for each diagnosed cause:

| Established cause | Candidate action |
| --- | --- |
| Independent content exists, no validation allocation | Consider deterministic coverage-aware allocation or a narrowly scoped allocation adjustment. Measure effects on the whole split first. |
| Allocated slot was not executed or failed unexpectedly | Correct the execution or generation defect; do not broaden mathematics merely to hide it. |
| Content was reused under another target | Check existing associations before treating this as missing evidence; do not duplicate images to raise counts. |
| Mathematical domain genuinely exhausted | Consider a justified domain/content expansion or a deliberate train/validation allocation tradeoff. |
| Intrinsically singleton task | Accept and document its evaluation limit, or reserve it for one split if that serves the evaluation goal. |

Choose coverage goals and acceptable training tradeoffs from the ledger. Do not promise 100%
label/view coverage when the mathematics cannot support independent examples. Existing deferred
offset expansion remains a separate curriculum decision; this plan does not activate it.

## Implementation and completion

- [ ] Select concrete follow-up packages with named owners, expected coverage gains and bounded
  changes to allocation or mathematical domains. Keep accepted limits explicit.
- [ ] Implement selected packages using the normal generator/view and dataset workflows.
  Preserve deterministic identities, validated target associations and content-disjoint splits.
  More retries, alternate drawings or reshuffling the same mathematics do not create independent
  held-out content. Do not weaken fingerprints or leakage checks to improve coverage totals.
- [ ] Compare the resulting snapshot with its pinned baseline: newly represented labels/views,
  realized allocations, remaining diagnosed gaps and lost training evidence. Use the existing
  split, churn and image-integrity reports alongside normal scoped artifact verification.

The investigation is complete when every gap has an evidenced cause or a specifically bounded
open question, and the prioritized implementation proposals and accepted limitations are explicit.
Each later implementation package is complete when its agreed coverage gain is demonstrated
without losing required task evidence or split integrity. A separate VQA accuracy benchmark and
classifier training changes are outside this plan.
