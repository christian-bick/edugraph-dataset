# KMK Content specs, joint release and completion

[Adoption plan](README.md) · [Sources and explorer](01-foundation.md) · [Processes and analysis](03-processes.md)

## 3. KMK Content specs

**Deliverable.** Author English target specs under [`src/spec/kmk/`](../../../src/spec/kmk/) for **all 205 KMK Content requirements**. Use the same export contract, matching, generation and review workflow as [CCSS](../../../src/spec/ccss/). Identify which competencies the existing catalog already supports and give every remaining competency a concrete disposition. Phase 4 can then release the supported exercises alongside CCSS while the outstanding work remains visible in the explorer.

At the [end of Phase 2](01-foundation.md#phase-2-results), the module contains only [`_module.ts`](../../../src/spec/kmk/_module.ts). Preview lists 205 requirements awaiting analysis in 28 groups. Keep `isolated = true` and `unionOrder = 200` during authoring. CCSS retains its default order of 100.

### What goes into the specs

Read each [source requirement](../../../data/standards/kmk.json) with its parent and course qualifiers. Identify the distinct mathematical work and observable learner actions before consulting the [crosswalk](crosswalk.csv). Apply [TSPEC-7](../../target-spec.md#tspec-7--categorize-each-competency-into-exactly-one-export) once per competency. A single requirement can contain several competencies with different outcomes.

| Finding | Authored export | What to verify |
|---|---|---|
| Existing generators and views support the complete competency | `spec` | Give the KMK definition its own source-based prefix and builder. Check every permutation, every matched pair and the evidence in the question and solution. Record qualifying existing CCSS samples separately from new KMK draws. |
| The ontology can express the work but a generator or view cannot yet deliver it | `implementationTodos` | Record the intended builder and reference a stable implementation package. Specify `reuse`, `expand` or `new` for each generator and view role. |
| The ontology lacks a distinction the competency needs | `ontologyTodos` | Link the source ID to a stable ontology package describing the missing Area, Ability or Scope and proposed entities. Reassess implementation support once the vocabulary exists. |
| The dataset medium cannot demonstrate the required performance | `beyondScope` | Explain the exact evidence the medium cannot supply. Keep exclusions separate from both backlogs. |

Only `spec` enters generation. Preserve the KMK source association even when a CCSS exercise can supply the same evidence. Use `equivalentTargets` within a module only for complete semantic identity under TSPEC-8. A shared package can serve several source entries without merging their identities.

For example, the crosswalk points from Primary 1.1.3 to `4.NBT.A.2`. A task comparing two numbers alone cannot demonstrate ordering a list or identifying neighbours. Review those actions separately. Keep a competency together when support stops at a particular number range or representation.

### Authoring order

| Batch | Requirements | Crosswalk (close / partial / gap) | Decisions to review |
|---|---:|---|---|
| Primary | 46 | 17 / 29 / 0 | Review the ten pilot entries first, then the remaining 36 across all five strands. Include space and shape, physical measurement versus instrument readings, and data collection versus interpretation. |
| ESA | 52 | 19 / 29 / 4 | Check direct and inverse proportion, tool use and contextual modelling in both directions. |
| MSA | 60 | 19 / 37 / 4 | Compare by strand with ESA, including the 24 identical wordings. Preserve separate IDs and decisions. Check digital algorithm implementation and changes in mathematical demand. |
| AHR | 47 | 12 / 15 / 20 | Review functions, systems, statistics, calculus, spatial analytic geometry, matrices and probability. Preserve the 35 shared requirements and 12 advanced additions. Test each permitted A1/A2 and B1/B2 path. |

The pilot is the first review batch. Use its findings to refine the remaining batches and continue authoring before resolving the backlog.

### Pilot selection

Start with these entries from the [Primary Content vocabulary](research.md#source-material). The CCSS references are candidates to inspect during the first review.

| IQB notation | Candidate CCSS work | What to investigate |
|---|---|---|
| 1.1.1 | `1.NBT.B.2a`, `4.NBT.A.1` | Can a learner explain grouping and adjacent place values as well as perform the conversion? |
| 1.1.2 | `4.NBT.A.2` | Can tasks relate two representations through the inclusive one-million bound? |
| 1.1.3 | `4.NBT.A.2` | Which tasks require ordering or finding neighbours beyond comparing a pair? |
| 1.2.5 | `2.NBT.B.9`, `7.EE.B.4a` | Can the learner identify and repair a specific arithmetic error and compare methods? |
| 1.2.7 | `4.NBT.B.4`, `5.NBT.B.5` | Separate executing each algorithm, explaining it and any fluency evidence the medium cannot supply. |
| 2.1.2 | `4.MD.A.1`, `2.MD.C.8` | Which relationships between units are supported? Keep existing English money examples where the units fit. |
| 2.2.3 | `4.MD.A.1`, `5.MD.A.1` | Check equivalent measures in single, decimal and mixed units. |
| 3.1.2 | `4.OA.C.5` | Distinguish explaining a numerical or shape pattern from generating its next term. |
| 5.2.1 | `7.SP.C.5` | Check elementary qualitative chance language and the extreme cases. |
| 5.2.2 | `7.SP.C.5–6` | Ask for a comparison based on observations. Keep numerical demands appropriate for primary learners. |

### Run each batch through the existing workflow

1. **Capture the baseline.** Use the [two-pass workflow](../../../.agents/skills/create-spec-from-standard/SKILL.md) and [plan template](../../target-spec-plan-template.md). Capture matching for the whole module under `temp/spec-plans/kmk/<batch>/`. The first baseline should have no targets. Preserve each baseline for comparison.
2. **Review the plan.** For every competency record its source ID, proposed disposition, required evidence, label ownership, expected matches or package and any unresolved questions. Check the [existing ontology terms](research.md#source-checks-for-the-importer) and label eligibility. Stop for human review before editing targets.
3. **Author the approved batch.** Use flat, stage-specific TypeScript files directly under `src/spec/kmk/`. The [catalog](../../../src/lib/spec-catalog.ts) skips underscore-prefixed files. Follow the [target rules](../../target-spec.md). Each active target needs an Area and a precise, observable Ability, with Scope where meaningful. Use stable KMK IDs such as `KMK.P22.i1.b2r` for Primary 1.1.2. Leave generator, view and ontology changes for separately reviewed packages.
4. **Inspect the matches.** Run the [matching diff, distinctness analysis and standards checks](../../harness/targets-matching.md). Explain every changed pair, including extra matches and identical label sets that hide different actions. Compare with CCSS independently. Keep the crosswalk outside validation and generation.
5. **Verify the batch.** Follow the [content completion sequence](../../content-authoring.md#inner-loop-and-completion-gate) for affected standards, including canonical generation, question and solution checks, live visual QA when needed, the strict offline audit, churn, splits and repository checks. Establish an unfiltered baseline before using affected generation. Keep the production union unchanged while KMK is isolated (TSPEC-10).

### Pilot measurements

Measure the first ten entries, then repeat for the full inventory. Record the source revisions, content commit, pinned ontology and renderer, and whether figures are planned, matched, rendered or release-verified. Use one CCSS baseline for both sides of each comparison. Retain the per-competency reasons behind these summaries.

| Question | Count or compare | Important boundary |
|---|---|---|
| How much is semantically identical? | German in-scope competency definitions with the same work, action and domain as at least one CCSS definition, divided by reviewed in-scope German definitions | Record narrower, broader, partial, unresolved and new cases separately. Count a German competency once even with many US counterparts. |
| How much is structurally identical? | Unique normalized KMK requested label sets also requested by CCSS, divided by all unique active KMK sets | Use `normalizeTargetLabels` and `labelSetKey`. Report pre-deduplication definition counts too. Matching labels alone prove no semantic equivalence. |
| How much works unchanged? | Reviewed in-scope competencies supported in full by existing generator/view pairs and verified artifacts | Separate unchanged, extended, new and still unsupported work. Count exclusions outside the denominator. |
| How much new data results? | CCSS-only selection versus CCSS followed by KMK, by split and mode | Separate additional retained rows, shared evidence, drops and displaced CCSS rows. Report question and solution images separately. |

[buildAssetIndexBundle](../../../src/lib/asset-index-builder.ts) accepts an explicit ordered `specNames` list. With both generated datasets present, compare `['ccss']` with `['ccss', 'kmk']` in a local integration test. Confirm the default union still excludes isolated KMK. The default local refresh follows union membership too. For a local combined preview, pass the explicit selection through the snapshot builder and record it in the snapshot identity. Keep that selection confined to development.

### Phase 3 handoff

Produce a stage-by-stage report from the reviewed specs and a fresh Preview snapshot. The [crosswalk](crosswalk.csv) identified 67 close, 110 partial and 28 gap candidates. Even a close candidate needs verified matches. A gap may already have the necessary ontology terms. Derive coverage and backlog counts from the authored competencies and verified matches.

| Check | Evidence to bring to the release rehearsal |
|---|---|
| All requirements analysed | Reconcile the exact 205 unfiltered source IDs with the four stage inventories. Preview shows zero entries awaiting analysis. Compare every approved competency to its export because [`spec_covered`](../../../src/lib/standards-coverage.ts) becomes true after the first disposition on a leaf. |
| Existing support verified | Record active definitions, permutations and matched generator/view pairs. Trace each to its KMK ID before deduplication. Distinguish shared sample evidence, newly generated samples and active targets still awaiting release evidence. |
| Gaps actionable | Reconcile both TODO reports with the explorer backlog by package ID and affected competencies. Count packages separately from source entries. List full and partial exclusions with reasons. |
| CCSS preserved | Compare with the [Phase 2 baseline](01-foundation.md#phase-2-results). Explain any changes to CCSS targets, matches, samples or split membership. Record losses in the simulated union for resolution before promotion. |

Use the existing [matching and backlog reports](../../harness/targets-matching.md) alongside the batch reviews.

```bash
npm run check:standards-spec -- --spec=ccss,kmk
npm run show:matching -- --spec=kmk
npm run show:imp-todos -- --spec=kmk
npm run show:ont-todos -- --spec=kmk
```

## 4. Publication

**Deliverable.** A verified joint release of CCSS and the supported portion of KMK Content. The release coverage bundles retain the reviewed TODOs and exclusions. Only active targets contribute exercises. Open ontology and implementation packages can remain at publication. Every active permutation in both standards needs exact evidence in the merged asset index.

Prepare the workflow during Phase 3 and rehearse it against the full spec inventory before promotion. Keep the prior CCSS-only release usable throughout. Follow the [approval procedure](../../harness/checks.md#human-approval-for-policy-changes) for changes to checks, actions and CI.

### 4A. Rehearse the combined build

- Extend [Validate Main](../../../.github/workflows/validate.yml) and the [quality action](../../../.github/actions/quality-gates/action.yml) to check both specs while KMK is isolated. Run shared build and test work once. Rebuild and validate every advertised Preview bundle. Separate the list of standards under development from those eligible for the union.
- The [coverage publisher](../../../src/lib/coverage-publication.ts) currently selects only CCSS for `latest`. Make release selection follow eligible modules. Exercise both standards in a staged rehearsal while keeping the public selection unchanged. Verify that each released coverage bundle reports the same dispositions and package IDs as the reviewed specs.
- In the [release job](../../../.github/workflows/release.yml), resolve eligible modules in declared order. Generate and strictly audit each in the same workspace before merging once. The existing [generation](../../../.github/actions/generate-dataset/action.yml) and [audit](../../../.github/actions/audit-release-dataset/action.yml) actions take one spec at a time. Keep live QA out of the release job.
- Keep one label-lens catalog, one merged dataset and one asset index. [Validate the index](../../harness/release.md#srcscriptsvalidate-asset-indexts) separately with `--spec=ccss` and `--spec=kmk`. Trace every active authored association through deduplication to the retained evidence, including those sharing a production representative. Compare the candidate merge to the full Phase 3 simulation. Retain the existing public `file_name`, `labels` and `solution` fields.
- Publish a catalog and uniquely named bundle files with one immutable release revision. Keep legacy CCSS filenames accessible. Update [deployment](../../../.github/workflows/deploy.yaml) to fetch one release tag, verify the catalog and its assets together, and build Preview from the validated main SHA. Check both the new layout and a pre-catalog release. Keep Firebase serving the release index and Hugging Face serving the pinned PNGs.
- Update the user README, [dataset card](../../../HF_README.md), explorer credits and [release guide](../../harness/release.md) with scope, licenses, command usage and milestone definitions. Keep the dataset language English and the existing third-party notices. Describe partial coverage accurately.

### 4B. Verify the effects of deduplication

The [merge](../../../src/lib/dataset-merge.ts) selects exercises by task fingerprint per view and split. Validation also checks mathematical content against the training selection. Source priority handles duplicates within a split. New KMK training content may still displace a CCSS validation example.

| Trial | Expected observation |
|---|---|
| Same requested labels, different target IDs and draws | Both exercises can survive. Measure the actual row increase. |
| Same task and view, same split | The earlier sample survives. Each additional association needs valid supporting evidence and compatible generation constraints. |
| Same content across training and validation | Verify cross-split exclusion and trace lost associations. Check independent solution draws as well as questions. |
| Same PNG with conflicting labels or mode | The strict image audit catches the conflict. Inspect the source of the collision before continuing. |
| Missing dataset, source mismatch or absent requested-label evidence | The candidate identifies the affected standard and definition. Keep the previous complete release active. |
| KMK appears only in Preview | Release remains usable with CCSS alone. Preview can display qualifying existing evidence without advertising a KMK release. |

### 4C. Promote and recover

After the rehearsal, remove isolation in a dedicated change, retain the higher union order, then regenerate, merge and validate the actual candidate using the [release workflow](../../harness/release.md). Compare per-standard evidence, union rows and split findings with the rehearsal before publication. Keep the last complete tag and deployment reference. If promotion fails, restore that complete catalog and matching index together. For a future CCSS-only candidate, restore isolation and rebuild. Leave historical releases immutable.

## 5. Complete Content

**Deliverable.** Resolve the packages recorded in Phase 3 until every in-scope KMK Content competency has verified release evidence. Prioritize packages that unblock several requirements or stages. Retain each source association throughout.

1. **Ontology packages.** Review the missing distinction and follow the [ontology workflow](../../../.agents/skills/update-ontology/SKILL.md). After the pinned dependency supports the change, recheck every affected competency. Move it to `implementationTodos` if a generator or view is still missing, or to `spec` once all permutations are supported.
2. **Implementation packages.** Follow the [implementation workflow](../../../.agents/skills/implement-spec/SKILL.md). Reuse or extend coherent generator and view families first. Verify the mathematical payload and the observable learner action before activating each complete competency.
3. **Recheck both standards.** Repeat the [batch review](#run-each-batch-through-the-existing-workflow) and [combined release checks](#4-publication) for affected work. Trace shared changes through CCSS and KMK matches, generated artifacts, retained samples and the published index.

At completion, reconcile each stage with its source inventory. Account for all in-scope competencies, with no pending analysis, unresolved TODOs or active permutations awaiting release evidence. Continue reporting full and partial exclusions separately. Record the verified Content release and comparison with the CCSS baseline before starting [Phase 6](03-processes.md).
