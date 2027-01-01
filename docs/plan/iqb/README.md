# Remaining work for KMK and CCSS mathematics

[Backlog](../README.md) · [Sources and rights](research.md) · [Adoption history](../../history/018-multiple-standards.md) · [Shared evidence](../../history/019-shared-evidence.md) · [Release history](../../history/020-reproducible-releases.md)

## 6. Complete Content

Resolve the [KMK Content backlog](https://coverage.edugraph.io/?standard=kmk) in
reviewed batches. Prioritize packages that unblock several requirements or stages.
Refresh both lists before selecting a batch.

```bash
npm run show:imp-todos -- --spec=kmk
npm run show:ont-todos -- --spec=kmk
```

At [v0.40.0-02](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-02),
14 of 205 requirements had full evidence, 127 had partial evidence and 64 still needed
their first exercise. The first two numeric columns show that release. The last two
count pending competencies in the current specs. A requirement can need several changes.

| Stage and spec | Partial | No evidence | Implementation TODOs | Ontology TODOs |
| --- | ---: | ---: | ---: | ---: |
| [Primary](../../../src/spec/kmk/primary.ts) | 24 | 18 | 5 | 0 |
| [ESA](../../../src/spec/kmk/secondary-esa.ts) | 40 | 8 | 4 | 0 |
| [MSA](../../../src/spec/kmk/secondary-msa.ts) | 48 | 9 | 48 | 0 |
| [AHR](../../../src/spec/kmk/upper-secondary.ts) | 15 | 29 | 63 | 0 |
| **KMK** | **127** | **64** | **120** | **0** |

The 120 implementation definitions span 243 pending permutations in 63 packages.
The ontology preview `0.42.0-pre.7.c8464ebb68e3` resolves the seven ontology entries. The resulting
implementation packages use `SingleMeasurementUnit` and `MultipleMeasurementUnits`, `ObliqueDrawing`,
`NestedIntervalCompleteness`, and both `LogarithmsBaseE` and `PowersOfE`. Count [shared packages](../../../src/spec/kmk/_packages.ts)
once across stages. Candidates with several consumers include `linear-equation-methods`,
`local-rates`, `measurement-unit-choice` and `everyday-measure-benchmarks`.

### Review each batch

1. **Plan from the source.** Capture the base commit, whole-module matches for both
   standards and the active evidence pin. Use the [two-pass workflow](../../../.agents/skills/create-spec-from-standard/SKILL.md)
   and [plan template](../../target-spec-plan-template.md) to review each source ID,
   action, domain, evidence and proposed disposition. Get batch approval before
   editing targets.
   The [crosswalk](crosswalk.csv) suggests reuse candidates. It confers no coverage.
2. **Resolve missing distinctions.** Follow the [ontology workflow](../../../.agents/skills/update-ontology/SKILL.md).
   Once the pinned ontology supports a claim, revisit every affected competency.
   Move it to `implementationTodos` if a capability is missing or to `spec` when
   all permutations are supported.
3. **Implement and verify.** Follow the [implementation workflow](../../../.agents/skills/implement-spec/SKILL.md).
   Reuse or extend coherent generator and view families first. Check the mathematical
   payload and the action the learner must perform in each view. Retain every source ID.
4. **Review equivalence at activation.** Compare complete tasks under
   [TSPEC-8](../../target-spec.md#tspec-8--definitions-must-be-distinct-exact-semantic-identities-must-be-declared).
   The 90 groups of identical pending definitions include 88 involving MSA and ten
   involving AHR. Some span three stages, such as checking a measurement against a
   familiar benchmark.
   Shared builders or identical wording alone cannot establish equivalence.
   Keep broader tasks distinct even when they share evidence.
5. **Verify both standards.** Review [matching and distinctness changes](../../harness/targets-matching.md)
   and follow the [completion gate](../../content-authoring.md#inner-loop-and-completion-gate).
   Check question and solution images, review churn and split integrity. Reuse verified
   evidence and render only missing draws. Run visual QA on new or changed review
   inputs and the strict offline audit on the pool. Trace every active association through the
   [joint release rehearsal](../../harness/release.md#rehearse-a-release) and both
   index checks. Verify published evidence before counting a package as released.

**Exit condition.** Reconcile each stage against the [source inventory](../../../data/standards/kmk.json),
including AHR levels and alternatives. Every in-scope competency needs verified release
evidence. Check each definition even when its parent already has a disposition.
Leave no unreviewed sources, unresolved TODOs or unsupported active permutations.
Report full and partial exclusions separately. The 13 current partial exclusions
cover such limits as fluency, field measurement, data collection and live tool use.
Keep the assessable parts visible.

## 7. Independent Processes

Start after Phase 6. Freeze the Content release, pin, source keys, denominators,
requested sets, representatives, matches and sample references for regression checks.
CCSS completion refers to in-scope Content. A Content Ability cannot establish
Processes coverage.

### 7A. Register the source hierarchies

Use **Standard → Dimension → standard-specific hierarchy → competency → targets**.
Keep `content` as the default. Add `processes` to each standard's
[registry](../../../src/lib/standards-registry.ts) with its own hierarchy and
initially unanalyzed leaves.

| Source | Preserve |
| --- | --- |
| IQB Primary | 19 entries in six families with age-appropriate contexts. |
| IQB lower secondary | 67 entries in seven families, including digital media. Count the shared ESA/MSA hierarchy once and filter by applicability. |
| IQB AHR | 40 general entries in six families. Preserve K identifiers, qualifications and demand bands separately from Content course levels. |
| [CCSS Mathematical Practice](https://www.thecorestandards.org/Math/Practice/) | MP1–MP8. Decompose each practice deliberately without replicating it across all grades. |

Use the [pinned sources and notices](research.md#source-material) and
[reviewed update procedure](../../harness/standards-explorer.md#kmk-content-source).
Verify identifiers, editions, order, relationships, rights and applicability offline.
Review source diffs before atomic updates. Keep the 126 IQB entries and eight
practices as separate denominators. Preserve the source demand bands without
generating every possible combination.

### 7B. Pilot process authoring in each standard

Follow the [batch review](#review-each-batch) and [target rules](../../target-spec.md).
Author targets directly from each process requirement. Choose a mathematical
context that requires the intended action. Keep all exercises, solutions,
summaries and UI in English. Standards dimensions are independent of ontology
dimensions. Both Content and Processes require at least one Area and one precise,
observable Ability per active target. Add Scope where meaningful. Emphasizing Area
for Content or Ability for Processes imposes no label quotas or restrictions.

- For MP3, ask the learner to critique the claim that 0.35 exceeds 0.4 and explain
  the place-value error. Choosing the larger number alone leaves critique untested.
- For Primary 5.2, ask for a labelled bar chart from tabular data. Reading a finished
  chart tests a different action.
- For Sek I 7.3.5, distinguish writing and checking spreadsheet formulas from operating
  software. For Primary 2.3, distinguish evaluating a solution from collaborating
  on it. Record justified exclusions for actions the medium cannot demonstrate.

Apply the same evidence, equivalence, TODO and scope rules to both dimensions.
Keep targets in the existing standard module. Preserve raw associations before
normalization and check file order, representatives and seeds. Review the pilots
before expanding by family and demand band.

### 7C. Carry the dimension through to publication

Trace the dimension through [source associations](../../../src/lib/source-competencies.ts),
[shared consumers](../../../src/lib/evidence-manifest.ts), the standards graph,
coverage bundles, tasks and asset resolution. Keep one physical pool, union and
index. Preserve existing metadata and label lenses. Test overlapping permutations
within and across dimensions. Keep both source trails for a qualifying shared sample.

Give each dimension independent coverage totals and a backlog. Show the
dimension selector only when the selected standard and channel offer
multiple hierarchies. Switch the overview, search, breadcrumbs, details, filters,
backlog and statistics together while retaining the asset source. Fall back to an
applicable root. Historical Content links must still open without a fabricated
Processes denominator.

Use the [harness checks](../../harness/harness-changes.md) and
[policy approval procedure](../../harness/checks.md#human-approval-for-policy-changes).
Verify each projection independently in Preview and Latest. Test missing targets,
TODOs, exclusions, shared sets and different actions on the same payload.
Compare Content with the frozen baseline and review every change before promotion.

## 8. Cross-dimensional analysis

Build a read-only matrix of Content strands and process families for one standard,
edition, applicable path and snapshot. Resolve each reviewed definition through its
requested label sets to concrete exercises. Show both source paths and actions.
Distinguish a shared context, an identical requested set and a shared sample.
Include records unique to either dimension.

Show each metric and denominator. Count leaves by source identity, competencies
by definition and samples by dataset revision, split and path. Preserve question
and solution modes. Compute margins independently because cells can overlap.
Distinguish verified zero overlap from missing targets, pending work, exclusions
and an unavailable index.

Reuse the browser's immutable lookup on demand. Test one-to-many sharing, repeated
ESA/MSA wording, equal labels without evidence, different actions, disjoint samples
and failed index requests. Reconcile margins against each dimension's snapshot.
Enabling analysis must leave coverage, target membership, generation inputs,
manifests and the union unchanged.
