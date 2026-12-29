# KMK Content specs, joint release and completion

[Adoption plan](README.md) · [Sources and explorer](01-foundation.md) · [Infrastructure consolidation](02-consolidation.md) · [Processes and analysis](03-processes.md)

## 3. KMK Content specs

**Sequence.** Phase 3A covered the [first ten Primary requirements](#primary-pilot-results). [Phase 3B](02-shared-evidence.md#handoff-to-phase-3c) adopted the pilot into a shared pool. Phase 3C adds the [remaining 36 Primary requirements](#remaining-primary-requirements), followed by ESA, MSA and AHR. The pilot measurements below describe the original independent generation runs.

**Deliverable.** Author English target specs under [`src/spec/kmk/`](../../../src/spec/kmk/) for **all 205 KMK Content requirements**. Use the same export contract, matching, generation and review workflow as [CCSS](../../../src/spec/ccss/). Identify which competencies the existing catalog already supports and give every remaining competency a concrete disposition. Phase 4 can then release the supported exercises alongside CCSS while the outstanding work remains visible in the explorer.

At the [end of Phase 2](01-foundation.md#phase-2-results), the module contained only [`_module.ts`](../../../src/spec/kmk/_module.ts). Preview listed 205 requirements awaiting analysis in 28 groups. Keep `isolated = true` and `unionOrder = 200` during authoring. CCSS retains its default order of 100.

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

Keep the [Primary pilot](#primary-pilot-results) as the migration fixture. For subsequent batches, compare the pre-render reuse plan with the physical delta and retained evidence for both modes. Resolve the implementation and ontology backlogs separately.

### Pilot selection

The first review used these entries from the [Primary Content vocabulary](research.md#source-material). The CCSS references were the initial candidates.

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

### Primary pilot results

The pilot at `3858bd86` gave all ten requirements a disposition. Each still had outstanding work. Preview reported 10 authored and 0 fully covered requirements out of 205. The other 36 Primary requirements and all 159 secondary requirements awaited analysis. The 43 backlog tasks comprised 26 analysis groups, 15 implementation packages and two ontology packages. KMK remained isolated from publication.

| Pilot measure | Result | Interpretation |
|---|---:|---|
| Reviewed competencies | 30 in scope, 1 excluded | The exclusion concerns sustained fluency over repeated attempts. Written execution, explanation and method choice remain assessable. |
| Existing capabilities | 11 of 30 | All 52 active permutations matched and rendered through 60 target–generator–view combinations. No generator or view changed. |
| Implementation backlog | 17 of 30 | 31 permutations across 15 packages had no production matches. |
| Ontology backlog | 2 of 30 | Identifying units by quantity kind and representing a measure in mixed units need separate distinctions. |
| Semantic overlap | 5 of 30 | Complete counterparts in CCSS for the same action, mathematics and domain, counted once per KMK definition. |
| Structural overlap | 49 of 52 | 11 active definitions produced 52 unique normalized requests before and after deduplication. The CCSS baseline had 908 definitions, 2,652 permutations and 2,547 unique requests. |

#### Evidence by requirement

| Primary | Retained evidence and limits |
|---|---|
| 1.1.1 | Deriving the adjacent value matches `4.NBT.A.1`. Bundling combines exchanges from `1.NBT.B.2a` and `2.NBT.A.1a`. Explaining why place changes the unit remains open. |
| 1.1.2 | Numeral writing and expansion combine bands from `2.NBT.A.3` and `4.NBT.A.2`. Term counts disambiguate smaller expanded sums from fractional place values. Single-number draws stop at 999,999. The separate correspondence task must explain the exact endpoint, for example 999,999 + 1 = 1,000,000. |
| 1.1.3 | A pair comparison in `4.NBT.A.2` leaves list ordering, neighbors and number-line location unresolved across the full interval. |
| 1.2.5 | Place partition explanations match `2.NBT.B.9`. Distributive explanations, comparison of arithmetic methods and error repair need further tasks. |
| 1.2.7 | Execution combines `4.NBT.B.4` and `5.NBT.B.5` with different constraints, including bounded multiplication. These are the KMK-only label sets. The written layouts prescribe a method, leaving explanation and suitability open. |
| 2.1.2 | Unit relationships use the metric and duration subset of `4.MD.A.1`. Major/minor monetary equivalence and independent unit identification remain open. |
| 2.2.3 | Single-unit conversions use a subset of `5.MD.A.1`. The approved decimal-time profile includes challenging cases such as 0.99 h = 59.4 min. Mixed-unit notation remains open. |
| 3.1.2 | Table-rule recognition matches `3.OA.D.9`. Applying number and shape rules matches the respective `4.OA.C.5` generation definitions. Describing both rules and recognizing a geometric rule still require independent tasks. |
| 5.2.1 | The `7.SP.C.5` probability prompts leave elementary vocabulary for certain, possible and impossible events unresolved. |
| 5.2.2 | Recorded trials from `7.SP.C.6` can support future primary prompts. Estimation and comparison differ by `NumericOrder`, the only adjacent definitions in the distinctness report. Ranking estimates requires an additional action. No equivalences were declared. |

#### Local selection and split findings

The baseline replay matched the CCSS index at `v0.40.0-01`. The unfiltered KMK run produced 148 images. All 60 combinations have training evidence and 14 of 15 allocated combinations have validation evidence. The tens bundle exhausted its distinct draws and reused the training question. The isolated image and split audits found no leakage. Seven views and 26 labels lack a validation example in this small batch.

All 148 images passed visual QA, including four that passed on independent second review. The strict offline audit verified every image against its passing cache record. The churn report showed 148 new identities with no replacements or removals.

Local inspection covered all 148 images across the 15 views. The mathematics, requested actions and layouts were consistent with the pilot. Five solutions contain minor wording errors in the existing views. The place-value explanation uses “1 ones” and the multiplication explanation uses “1 place shifts”. Track these separately with the shared views. The sampled partition explanations show no exchange of ones for tens, so they give limited evidence about regrouping.

The local comparison called `buildAssetIndexBundle` with `['ccss']` and `['ccss', 'kmk']`. The default selection remained CCSS alone.

| Split and mode | CCSS baseline | KMK offered | KMK dropped | CCSS displaced | Combined | Net gain |
|---|---:|---:|---:|---:|---:|---:|
| Training questions | 3,001 | 60 | 5 | 0 | 3,056 | 55 |
| Training solutions | 3,001 | 60 | 5 | 0 | 3,056 | 55 |
| Validation questions | 681 | 14 | 1 | 1 | 693 | 12 |
| Validation solutions | 681 | 14 | 1 | 1 | 693 | 12 |
| **Total** | **7,364** | **148** | **12** | **2** | **7,498** | **134** |

The candidate retains both modes for every KMK request and matched path. Of the 52 requests, 46 have images from both standards, three have only CCSS images and three have only KMK images. Seven retained questions carry explicit cross-standard associations. Training selection displaced the CCSS validation exercise `5.MD.A.1-convert-within-system~15ef46a4` and excluded its KMK counterpart.

**Historical joint publication blocker.** The independent runs grouped an exercise by its question. Three pairs of distinct questions had independently drawn solutions with identical content, task fingerprints and PNG bytes across the two splits. The joint byte audit also reported six same-split warnings. [Phase 3B](02-shared-evidence.md#handoff-to-phase-3c) resolved the three collisions by reusing the original CCSS draws. Recheck all associations before promotion in Phase 4.

| Training solution | Validation solution |
|---|---|
| `2.NBT.B.9-explain-strategies~8adcd14f` | `KMK.P22.i1.g5g-explain-place-partitions~8adcd14f` |
| `KMK.P22.i1.f3r-convert-measures~b849740e` | `4.MD.A.1-convert-larger-to-smaller~cdecceb8` |
| `5.MD.A.1-convert-within-system~c38cea16` | `KMK.P22.i1.f3r-convert-measures~c38cea16` |

The pilot used IQB `v10/i1` revision `fe57380c7453816ee0e214c6c49f595e8f22f4b2`, ontology v0.40.0 and renderer `playwright-1.60.0-noble-linux-amd64@sha256:9bd26ad900bb5e0f4dee75839e957a89ae89c2b7ab1e76050e559790e946b948:capture-fit-view-v1`. These measurements describe the local pilot. The selection deliberately sampled likely overlaps and difficult boundaries.

### Remaining Primary requirements

The [Primary spec](../../../src/spec/kmk/primary.ts) combines the ten [pilot requirements](#primary-pilot-results) and the 36 leaves added at `b062a584`. Its builders follow the five strands. The exports retain the original order, with the pilot entries first. Of the 36 new leaves, four have only active definitions, 17 have both active and other dispositions, and 15 have no active definition yet.

| Authored work | New batch | Primary total |
|---|---:|---:|
| In-scope competencies | 97 | 127 |
| Active definitions | 39 | 50 |
| Active permutations, all distinct | 173 | 225 |
| Permutations with identical CCSS requests | 171 | 220 |
| Matched permutation–generator–view pairs | 207 | 267 |
| Implementation definitions / permutations / packages | 54 / 240 / 38 | 71 / 271 / 53 |
| Ontology entries / packages | 4 / 2 | 6 / 4 |
| Excluded performances | 4 | 5 |

The comparison against the pilot at `2371d7cf` found no removed paths, new equivalences or overlapping definitions. The only one-label adjacency remains the pilot’s distinction between estimating and comparing chances. All 240 new implementation permutations have zero production matches. The reviewed crosswalk found likely whole-definition CCSS counterparts for 27 of the 97 new in-scope competencies. Other definitions can reuse some or all of their evidence across multiple CCSS sources.

| Strand | Evidence boundary |
|---|---|
| Number and operations | An inverse equation supports guided calculation. Automatic recall requires observation. The only new requests are explanations of commuting and regrouping three factors through 100. |
| Quantities and measurement | Reading a pictured instrument differs from handling it. Benchmark knowledge and unit selection need separate ontology packages. Story tasks that print the equation leave the independent choice of operation open. |
| Patterns and functions | Paired tables support construction and recovery of missing values. Explaining the rule in context needs a separate prompt. |
| Space and shape | Drawing a box net, predicting which faces will meet and building the surface require different responses. Tool-specific drawings establish the requested product. |
| Data and chance | A graph comparison must require reading the counts. Live data collection and independent software operation cannot be verified from a completed display. |

**Shared evidence.** The 207 new paths use 490 distinct images. Of those, 486 already existed on 205 paths, including three historical question-only bindings. One missing-factor image serves two requests. The two new permutations ask learners to explain commutativity and associativity of multiplication through 100. Each added a training question and a training solution. The 267 Primary paths now have 639 references to 638 distinct images.

**Operand widths.** The first generation attempt exposed a missing `SingleDigitSmallestOperand` annotation under `LD-OPERANDS-02`. For a product of three nonnegative integers below 1,000, at least one factor must be below ten. The [generator correction](../../../src/generators/arithmetic/arithmetic-property-relations/spec.ts) at `53f92f01` infers the label from the operation and product bound. It leaves distribution, matching and sampling unchanged. Under `SPEC-12`, the generator’s own range resolver selects one interval and checks feasibility without a random draw. The [generator tests](../../../src/generators/arithmetic/arithmetic-property-relations/generator.test.ts) exercise the feasible contexts. The [spec tests](../../../src/generators/arithmetic/arithmetic-property-relations/spec.test.ts) verify exhaustive resolution at the 100, 120 and 1,000 bounds and compare the selected configuration, replay and random state.

The canonical renderer retained 7,322 images directly and rerendered 50 existing images for the affected generator. All 7,372 previous sample keys, PNG hashes, QA keys and path bindings survived unchanged. The shared store now has 3,038 physical paths and 7,376 images, of which 6,012 are training images and 1,364 are validation images. KMK remains isolated under `TSPEC-10`.

| Primary verification | Result against the Phase 3B baseline |
|---|---|
| Physical owners | KMK uses 626 CCSS images, eight pilot images and four new shared images. The churn report against `2371d7cf` found 634 stable identities and four additions. |
| Visual QA and replay | All four new images passed visual review at `b5605198`. The strict offline audit verified all 7,376 samples at local pin `0653593fe0b0b946a8c6007680bb24f2789dfc2c4b34f7bc5ceac17848131c4b`. A repeat plan scheduled zero renders. |
| Split integrity | All 267 paths have training evidence. The 532 training and 106 validation images show no split leaks or redundant tasks. The image audit still reports three pairs of byte-identical CCSS images, all present before this batch. |
| Validation gaps | 53 of the 69 allocated paths have validation samples. The other 16 already lacked them in CCSS. They affect bundling (1), quotient interpretation (3), estimation (2), fact inversion (1), outlines (1), shape naming (1), dimension classification (4) and shape construction (3). The CCSS split report is unchanged. |
| Asset replay | The CCSS asset index matches all 2,547 frozen label groups and resolves 7,364 images. The combined local index contains 2,552 groups, including all 225 active KMK permutations. |

Local Preview reconciled all 132 Primary competencies and their 496 active or pending implementation permutations. Of 46 requirements, 28 have some dataset evidence and four are fully covered. The explorer lists 53 implementation packages and four ontology packages with the expected source IDs. Its 15 analysis tasks group the 159 requirements in the other three stages. The new snapshot reused 7,372 image files and wrote four.

### ESA requirements

The [ESA spec](../../../src/spec/kmk/secondary-esa.ts) at `370703a3` assigns a disposition to every competency in the 52 Erster Schulabschluss requirements. Four requirements have only active definitions (1.9, 1.10, 3.13 and 4.8), 40 combine active work with another disposition, and eight have no active definition yet. The review used the 2022 ESA Content vocabulary at IQB revision `3c87171ab29432dae2cef40edc66890d9f137192` and ontology v0.40.0.

| Authored work | ESA | Primary and ESA |
|---|---:|---:|
| In-scope competencies | 183 | 310 |
| Active definitions | 92 | 142 |
| Active permutations / distinct label sets | 310 / 303 | 535 / 491 |
| Distinct sets also requested by CCSS | 292 | 478 |
| Distinct request–generator–view paths | 323 | 540 |
| Implementation definitions / permutations / packages | 84 / 161 / 59 | 155 / 432 / 110 |
| Ontology entries / packages | 7 / 5 | 13 / 7 |
| Excluded performances | 4 | 9 |

**Overlap.** The crosswalk review identified likely whole CCSS counterparts for 57 of the 183 in-scope ESA competencies. Reuse at the level of individual exercises is higher. Of the 303 distinct active requests, 292 already occur in CCSS and another three occur only in Primary. The 37 shared with Primary include 34 that also occur in CCSS. The catalog loads Primary first, preserving its representatives. Matching added 266 normalized requests and 273 pairs without changing or removing existing generation plans. All 161 new implementation permutations had zero production matches.

**Equivalences.** The four shared competencies with Primary are counting squares, counting cubes, converting measures by direct scaling and estimating against a supplied benchmark. ESA 2.7 and 4.7 share two more for finding right-triangle lengths and calculating measures from similar triangles. The construction tasks remain separate. The other ESA comparisons included four containments, one overlap and ten pairs differing by one label. These retain separate definitions, including the distinction between graphing supplied frequencies and classifying observations before drawing bars.

**Outstanding work.** The [shared packages](../../../src/spec/kmk/_packages.ts) cover survey design, observation logs, unit selection and everyday benchmarks. Recheck the two survey-related equivalences when both stages have active definitions. The three new ontology proposals distinguish simple interest, fractions of a turn and oblique drawings. The exclusions concern independent mental calculation, field measurement, collecting real data and conducting physical random trials.

**Modelling and tools.** A constant ratio supports direct proportion. Inverse proportion requires a constant product. Applying a given function, deriving a model and inventing a situation from a rule have separate prompts. Digital tasks require inspectable work such as spreadsheet formulas, graph settings or construction commands. A finished diagram alone cannot establish that the learner operated a tool.

**Shared evidence.** The forecast and canonical build agree. The 330 ESA target–pair associations resolve to 323 paths. Of these, 315 reuse 774 images (766 CCSS and eight KMK). Two historical line-classification paths have only a question linked to the request. The eight new paths added 20 images. All 7,376 previous sample records and the bindings on all 3,038 prior paths survived unchanged. Planning again scheduled zero draws.

| ESA exercise | New paths | Training questions / solutions | Validation questions / solutions |
|---|---:|---:|---:|
| Evaluate one power | 1 | 1 / 1 | 0 / 0 |
| Group observations and draw bars at scales 1, 2, 5 and 10 | 4 | 4 / 4 | 1 / 1 |
| Read a bar height at scales 2, 5 and 10 | 3 | 3 / 3 | 1 / 1 |

Local inspection of all 20 new images confirmed that the classification tasks show unsorted cards and the quantity represented by each one. The graph-reading questions leave the requested count blank. The power question shows a parenthesized fraction with an integer exponent. The independent solution expands a cube into three equal factors.

| Verification | Result |
|---|---|
| Visual QA | All 20 new images passed, including one independent second review of the parenthesized fraction as the base of a power. The [power](../../../cache/vqa-validation/dataset-shared/numerical-power-expressions.jsonl) and [graph](../../../cache/vqa-validation/dataset-shared/statistical-graphs.jsonl) reviews at `88f95142` are the only new cache records. |
| Evidence and review scope | ESA links to 794 distinct images. Across both stages, 1,310 images carry KMK associations. Visual QA also includes six paired images without a direct association, giving 1,316 passing records in the KMK review. |
| Strict offline audit | The shared pool passed with exact cached judgments for all 7,396 samples (6,028 training and 1,368 validation). Its 3,046 physical paths use the same canonical renderer as the Primary pilot. |
| Training and validation | All 540 KMK paths have training evidence. Of 140 paths allocated to validation, 117 have a validation example. The other 23 already lacked one in CCSS. ESA brings five fraction-reading and two line-classification gaps alongside the 16 previously noted for Primary. |
| Split and image integrity | The 1,076 training and 234 validation images linked to KMK show no split leaks or redundant tasks. The pool retains the same three same-split CCSS byte-duplicate warnings. |
| Asset replay | The CCSS index matches all 2,547 frozen label groups and 7,364 images. The combined local index contains 2,560 groups and 7,396 images, including all 491 distinct KMK requests. The release selection remains CCSS alone. |
| Local Preview | All 187 ESA competencies and 471 active or pending implementation permutations reconcile with their sources. Of 52 requirements, 44 have evidence and four are fully covered. Across both stages the explorer reports 110 implementation packages, seven ontology packages and ten analysis tasks for the 107 MSA and AHR requirements. |

### MSA requirements

The [MSA spec](../../../src/spec/kmk/secondary-msa.ts) covers the 60 Mittlerer Schulabschluss requirements from the 2022 IQB Content inventory. The source uses the same revision and ontology version as ESA. Of the 52 requirements with an ESA counterpart, 24 have identical German wording and 28 have revised wording. Eight are new. The source numbering skips 1.16.

| Authored work | MSA | Primary, ESA and MSA |
|---|---:|---:|
| In-scope competencies | 262 | 572 |
| Active definitions | 127 | 269 |
| Active permutations / distinct label sets | 408 / 397 | 943 / 584 |
| Distinct sets also requested by CCSS | 386 | 571 |
| Distinct request–generator–view paths | 419 | 633 |
| Implementation definitions / permutations / packages | 127 / 276 / 91 | 282 / 708 / 142 |
| Ontology entries / packages | 8 / 6 | 21 / 8 |
| Excluded performances | 4 | 13 |

**Shared work.** Of the 52 corresponding requirements, 51 share at least one complete active or pending task with ESA. The exception is 5.3, where MSA requires explicit sampling and instrument decisions. The [builder factories](../../../src/spec/kmk/_builders.ts) create separate builders for each source ID. MSA shares 89 active and 76 pending definitions with ESA. Six existing equivalence groups gained MSA members and 83 groups are new. For example, the missing-side calculation is common to ESA and MSA 2.7 and 4.7. All four prefixes belong to one declaration. Keep the 79 pending groups involving MSA out of active declarations until their implementations and equivalence have been reviewed.

**Partial overlap.** MSA 3.8 includes both simple ESA linear-equation profiles and six more involving distribution or collecting terms. The two definitions stay distinct and reuse the common exercises. Of 397 distinct MSA requests, 304 already occur in KMK and the other 93 occur in CCSS. Matching added 93 KMK pairs, preserving all previous pairs and generation plans. All 276 implementation permutations had zero production matches. The 220 distinctness comparisons involving MSA agree with the reviewed plan.

**Remaining work.** The [shared packages](../../../src/spec/kmk/_packages.ts) serve multiple stages. MSA reuses 59 implementation packages and adds 32. The new ontology proposal covers completeness of the real line. Existing proposals cover simple interest, unit selection, fractions of a turn, measurement benchmarks and oblique drawings. The exclusions concern exclusively mental calculation, independent field measurement, real-world data collection and live random trials.

**Evidence.** The canonical build for `92359064` retained all 7,396 sample records, including the original image digests and QA keys, and preserved the existing bindings on all 3,046 paths. MSA adds 430 target–pair associations on 419 paths. The 1,036 images come from CCSS (1,008), the original KMK draws (eight) and the shared pool (20). The two historical question-only paths for parallel and perpendicular line classifications remain visible in 4.6. A second generation plan scheduled zero draws.

**Scope of the examples.** Simple roots in 1.15 use exact square and cube roots. Method selection and evaluation belong to 1.17. Spreadsheet formulas, dependencies and recalculation belong to 1.18. For 2.7 and 4.7 the trigonometry tasks use right triangles. The current similarity examples have scale factors one and two. The triangle construction samples omit the ambiguous two-solution case. The generators support both dissimilar figures and two-solution triangles.

**Coverage and splits.** Local Preview reconciled all 266 MSA competencies and 684 active or pending implementation permutations with their sources. Requirements 1.9, 1.10 and 4.8 are fully covered. A further 48 have some evidence and nine have none yet. The combined KMK backlog contains 142 implementation packages, eight ontology packages and five analysis tasks for the 47 AHR requirements.

All 633 KMK paths have training evidence. The 1,540 images linked to KMK comprise 1,262 training and 278 validation images. Of 162 allocated validation paths, 139 have samples. The 23 gaps already existed. There are no split leaks or redundant tasks. The churn report confirmed unchanged identities and bytes for every linked image.

**Validation.** All 1,546 samples in the KMK QA scope, including historical records, had passing cached reviews. The strict audit verified all 7,396 physical samples. No live reviews were needed. The CCSS asset index still matches all 2,547 frozen label groups and 7,364 images. The combined local index contains 2,560 groups and 7,396 images, including all 584 distinct KMK requests. KMK remains isolated from release.

### AHR requirements

The [AHR spec](../../../src/spec/kmk/upper-secondary.ts) at `7f0c9146` covers the 47 Allgemeine Hochschulreife requirements from the [2012 IQB Content vocabulary](https://github.com/iqb-vocabs/v55/blob/1e985d194d386aaaf93b16158db6de55bcf8c459/l1_Die_mathematischen_Leitideen.ttl). It uses ontology v0.40.0. All 99 competencies have a disposition. Existing tasks cover 30, another 67 require implementation and two need ontology additions. No AHR performance is excluded.

**Course selection.** The hierarchy holds 35 requirements for both levels and 12 advanced additions, including nine requirements tied to alternatives. The complete inventory spans all options. A single course selects one A and one B. A1 covers matrix processes and A2 adds spatial analytic geometry. At the advanced level B1 covers precision of binomial estimates and B2 covers hypothesis tests. The advanced normal-distribution tasks apply to both. The eight selectors agree with the exact source records and the Preview dispositions.

| Level | A | B | Requirements | Full | Partial | No evidence | Active / implementation / ontology competencies |
|---|---|---|---:|---:|---:|---:|---:|
| Basic | A1 | Either | 33 | 3 | 13 | 17 | 28 / 46 / 1 |
| Basic | A2 | Either | 34 | 3 | 13 | 18 | 28 / 49 / 1 |
| Advanced | A1 | B1 or B2 | 42 | 3 | 15 | 24 | 30 / 57 / 2 |
| Advanced | A2 | B1 or B2 | 43 | 3 | 15 | 25 | 30 / 60 / 2 |

**Complete requirements.** Existing exercises cover combining and composing functions (L 4.1.2), modeling random phenomena with random variables and distributions (L 4.1.12) and simple sample-to-population inference (L 5.1.6). Of the 12 requirements screened as close to CCSS, 11 have some evidence. Seven of the 15 partial candidates have evidence. None of the 20 gap candidates have a complete active competency. L 5.1.3 illustrates the need to check each prompt. The earlier independence exercise compares attributes of one draw. AHR requires testing independence between stages of an experiment.

**Shared work.** Nine active definitions share complete tasks with MSA. Seven form new groups, and the [existing groups](../../../src/spec/kmk/secondary-msa.ts) for contextual center and simple simulation gain AHR members. Ten pending identities use shared builders, including the instantaneous-rate interpretation common to L 2.1.3 and L 4.1.3. Recheck these before declaring equivalence at activation. The 29 AHR distinctness findings comprise 26 identical pairs, two cases of containment and one adjacent pair. The affine-only tasks fall inside the wider model-construction family. Classifying line pairs remains separate from classifying relationships involving a plane.

**CCSS comparison.** All 51 active permutations match CCSS. Twenty of the 30 active definitions have a complete CCSS counterpart by request set and learner action. The other ten narrow or combine earlier tasks. For example, the spatial Pythagorean task omits the planar variants and the distribution task combines theoretical and empirical construction. Twenty permutations already occur in KMK. The 31 additional matches preserve every earlier representative and generation plan. The 136 existing CCSS images include 51 training questions, 51 training solutions, 17 validation questions and 17 validation solutions. Every AHR path has both modes.

**Remaining work.** All 102 implementation permutations have zero current matches. AHR reuses eight implementation packages and adds 26, covering matrix modeling, spatial geometry, calculus and statistics. The ontology proposals are `Area.OrderedTupleNotation` for positional records without vector or matrix structure, and `Scope.NaturalExponentialBase` for the inverse relationship between the natural logarithm and exponential function.

### Phase 3 handoff

The four stage specs at `7f0c9146` account for all 205 Content requirements. The [crosswalk](crosswalk.csv) screened 67 as close, 110 as partial and 28 as gaps. Preview now resolves every source ID and has zero analysis tasks. Full coverage requires evidence for the entire requirement. Partial coverage means at least one active competency has evidence and work remains. The other requirements have authored TODOs only.

| Stage | Requirements | Full | Partial | No evidence | Active definitions | Active permutations | Distinct sets | Matched paths | Linked images |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [Primary](../../../src/spec/kmk/primary.ts) | 46 | 4 | 24 | 18 | 50 | 225 | 225 | 267 | 638 |
| [ESA](../../../src/spec/kmk/secondary-esa.ts) | 52 | 4 | 40 | 8 | 92 | 310 | 303 | 323 | 794 |
| [MSA](../../../src/spec/kmk/secondary-msa.ts) | 60 | 3 | 48 | 9 | 127 | 408 | 397 | 419 | 1,036 |
| [AHR](../../../src/spec/kmk/upper-secondary.ts) | 47 | 3 | 15 | 29 | 30 | 51 | 51 | 51 | 136 |
| KMK | 205 | 14 | 127 | 64 | 299 | 994 | 615 | 664 | 1,624 |

**Backlog.** Preview and the CLI reports agree on each package and its affected sources. Of 671 in-scope competencies, 299 have active targets. A package, label set, path or image can serve several stages. The totals count these once across KMK.

| Stage | Implementation definitions | Pending permutations | Implementation packages | Ontology entries | Ontology packages | Exclusions |
|---|---:|---:|---:|---:|---:|---:|
| Primary | 71 | 271 | 53 | 6 | 4 | 5 |
| ESA | 84 | 161 | 59 | 7 | 5 | 4 |
| MSA | 127 | 276 | 91 | 8 | 6 | 4 |
| AHR | 67 | 102 | 34 | 2 | 2 | 0 |
| KMK | 349 | 810 | 168 | 23 | 10 | 13 |

**Exclusions.** All 13 are partial. A static response cannot establish automatic recall or sustained fluency (Primary 1.2.2 and 1.2.7), physical instrument handling (2.2.2), personal data collection (5.1.1) or live software operation (5.1.2). ESA and MSA each exclude entirely mental calculation (1.6), independent measurement (2.6), field collection (5.4) and conducting physical random trials (5.9). The respective equations, readings, records and analyses remain assessable.

**Shared evidence.** The 1,078 KMK source-to-path associations resolve to 664 paths. CCSS supplies 602 of the 615 distinct requested label sets and shares 651 paths. KMK references 1,592 CCSS images, eight original KMK images and 24 shared-pool images. The 32 images beyond the CCSS baseline comprise 13 training questions, 13 training solutions, three validation questions and three validation solutions. Every KMK path has training evidence. Validation samples exist on 150 of 173 allocated paths. The 23 unfilled allocations and five paths linked to only one image mode predate AHR.

**Verification.** The canonical AHR build retained every sample, QA key and existing binding on all 3,046 physical paths. The [shared snapshot](../../harness/generation.md#shared-evidence) `722356fac13d06101ffcdd1036880041cf4985c1c390f0c1d7e49b9a27f2a69e` uses Playwright 1.60.0 on Linux amd64 with the existing capture profile. A second plan required zero draws. The three historical same-split image warnings are unchanged. All 1,630 records in the KMK QA scope passed from cache, including six historical samples in addition to the 1,624 linked images. The strict audit verified all 7,396 physical samples.

**Release boundary.** KMK remains isolated. The CCSS index retains all 2,547 frozen label groups and 7,364 images. The combined local index contains 2,560 groups and 7,396 images. Phase 4 must verify what survives the actual merge before publication.

Use the following checks before the release rehearsal.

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
- In the [release job](../../../.github/workflows/release.yml), resolve eligible modules in declared order. Restore the verified shared snapshot, plan all active requests together and execute the missing work once. Strictly audit physical samples and each standard's references before merging once. Adapt the existing [generation](../../../.github/actions/generate-dataset/action.yml) and [audit](../../../.github/actions/audit-release-dataset/action.yml) actions after the Phase 3B rehearsal. Keep live QA out of the release job.
- Keep one label-lens catalog, one merged dataset and one asset index. [Validate the index](../../harness/release.md#srcscriptsvalidate-asset-indexts) separately with `--spec=ccss` and `--spec=kmk`. Trace every active authored association through deduplication to the retained evidence, including those sharing a production representative. Compare the candidate merge to the full Phase 3 simulation. Retain the existing public `file_name`, `labels` and `solution` fields.
- Publish a catalog and uniquely named bundle files with one immutable release revision. Keep legacy CCSS filenames accessible. Update [deployment](../../../.github/workflows/deploy.yaml) to fetch one release tag, verify the catalog and its assets together, and build Preview from the validated main SHA. Check both the new layout and a pre-catalog release. Keep Firebase serving the release index and Hugging Face serving the pinned PNGs.
- Update the user README, [dataset card](../../../HF_README.md), explorer credits and [release guide](../../harness/release.md) with scope, licenses, command usage and milestone definitions. Keep the dataset language English and the existing third-party notices. Describe partial coverage accurately.

#### Rehearsal record

The implementation started at `aefe6c08` after the rebase merge of PR #30. The
[release procedure](../../harness/release.md#rehearse-a-release) uses the current checks
and shared generation commands. Only the disposable clone made KMK eligible.
The release tag below is a local input to the tools. No GitHub Release, Hugging Face tag
or Firebase deployment was created.

| Check | Rehearsal result |
|---|---|
| Development and release scope | Preview rebuilt and validated all 467 CCSS leaves and 205 KMK requirements. With isolation intact, Latest selected only CCSS. With KMK eligible in the clone, Latest selected `ccss,kmk` in that order. |
| Source fidelity | Both candidate bundles passed comparison with the reviewed definitions, dispositions and package assignments. The KMK backlog contains 168 implementation and 10 ontology packages. There are no pending analysis tasks. CCSS retains its existing Modeling cluster warning. |
| Restore | Exported the Phase 3 pin, archived and unpacked it, then restored it with the committed caches in a fresh checkout. The strict offline audit passed for 7,396 physical samples. The manifest also retains 140 historical reviews. |
| Shared plan | All 3,046 physical paths were retained, including 651 shared paths. Only the eligibility flags on 13 KMK paths changed. All pixels and QA inputs stayed identical. There were no draws or live reviews. The three historical same-split image warnings remain. |
| CCSS split | 6,002 training and 1,362 validation images. Training covers all 3,033 paths. Validation covers 681 of 750 allocated paths. |
| KMK split | 1,324 training and 300 validation images. Training covers all 664 paths. Validation covers 150 of 173 allocated paths. Both split reports found zero cross-split leaks and zero redundant tasks within either split. |

**Merged evidence.** The single merge produced 6,028 training and 1,368 validation
images. All 7,396 files matched the Phase 3 simulation byte for byte at the same split
and path. Every public row contained exactly `file_name`, `labels` and `solution`.
The label-lens catalog passed validation against the candidate revision and source SHA.
Separate CCSS and KMK index checks passed. All 2,560 requested-label groups and 7,432
sample links matched the simulation. A physical image can serve several label groups.
The candidate snapshot passed a second offline restore into an empty store.

**Authored evidence.** The [release trace](../../../src/lib/release-evidence.ts) checked each
source ID against the retained paths and samples, including multiple IDs that share a
production representative. It found no missing or unexpected associations. The image counts
overlap across standards. The union report counted 722 annotation labels and 3,579 distinct
combinations on the images. These combinations include evidence beyond the requested labels.

| Standard | Active target IDs | Requested label sets | Paths | Source-to-path associations | Referenced images |
|---|---:|---:|---:|---:|---:|
| CCSS | 2,652 | 2,547 | 3,033 | 3,268 | 7,364 |
| KMK | 994 | 615 | 664 | 1,078 | 1,624 |

**Explorer compatibility.** The staging tool produced 12 uniquely named JSON files.
The deployment rehearsal used local SHA-256 digests in the GitHub release metadata format.
The explorer client read both standards from the restored candidate build, with one CCSS
task and 178 KMK tasks in each channel. It also read the actual pre-catalog release
`v0.40.0-01` at `7c736069ebee5a0e33cb6cb87bc9283919aba59c` using its published asset
digests. That release offered only CCSS. The test did not require a published candidate
or requests for candidate PNGs on Hugging Face.

**Reproduction.** The rehearsal restored the isolated [Phase 3 snapshot](#phase-3-handoff)
by passing its digest directly. The branch pin file incorrectly contained `undefined`
until [Phase 4C](#4c-promote-and-recover) recorded the verified joint manifest.
The disposable clone used release machinery from `63270587` with KMK eligibility enabled at
local commit `69cec2b5381862f1bc8ccc84eba7864f90a1347f`. The candidate revision was `v0.40.0-02`.
The resulting operational manifest has pin
`b39d0486d0a9db6c227485bc831c41f5dec548080a8a33b435084fb33744bd87`. The full manifest comparison
allows only isolation flags to change. Reuse the matching reviewed caches and the
[snapshot procedure](../../harness/release.md#prepare-a-pinned-snapshot).
This rehearsal measured retention. Phase 4C adds independent rendering from the
versioned allocation decisions.

### 4B. Verify the effects of deduplication

The [shared planner](../../../src/lib/evidence-graph.ts) resolves ownership before rendering. The [release merge](../../../src/lib/evidence-release.ts) materializes the verified selection once. Compare it with the [independent pilot](#local-selection-and-split-findings), where a new training exercise displaced a CCSS validation example. A conflict with pinned validation content now stops publication for investigation.

| Trial | Expected observation |
|---|---|
| Same requested labels, different target IDs and compatible plans | Retain one set of samples and all qualifying associations. A new reference alone adds zero draws and zero visual reviews. |
| Same task and view, same split | The earlier sample survives. Each additional association needs valid supporting evidence and compatible generation constraints. |
| Same content across training and validation | Verify cross-split exclusion and trace lost associations. Check independent solution draws as well as questions. |
| Same PNG with conflicting labels or mode | The strict image audit catches the conflict. Inspect the source of the collision before continuing. |
| Missing dataset, source mismatch or absent requested-label evidence | The candidate identifies the affected standard and definition. Keep the previous complete release active. |
| KMK appears only in Preview | Release remains usable with CCSS alone. Preview can display qualifying existing evidence without advertising a KMK release. |

#### Deduplication results

Phase 4B started at `3ddd5a78`. The trials used the [staged build](#rehearsal-record),
the independent Primary pilot, the [adopted pilot](02-shared-evidence.md#handoff-to-phase-3c)
and the published `v0.40.0-01` CCSS index. KMK stayed isolated in the working tree.
The shared selection preserved all 2,547 published CCSS requested-label groups, including
their sample references. The only additions were 13 groups and 32 images.

| Physical images | Train questions | Train solutions | Validation questions | Validation solutions | Total |
|---|---:|---:|---:|---:|---:|
| Published CCSS | 3,001 | 3,001 | 681 | 681 | 7,364 |
| Additional images | 13 | 13 | 3 | 3 | 32 |
| Joint candidate | 3,014 | 3,014 | 684 | 684 | 7,396 |

**New references.** All 7,372 samples from the adopted pilot retained their bytes,
splits and QA keys. Its 3,036 paths retained their owners and bindings. The 60 pilot
paths now reference 140 CCSS images and eight original KMK images. For a separate
test of adding references alone, compare the pre-AHR manifest
`42c882f2b19e2176400d94ae7d0670f041d91ac6155a7749336f91e86291c81f` with the
[Phase 3 pin](#phase-3-handoff). All 51 added target IDs used 51 existing paths
and 136 images. The physical sample and review inventories stayed identical.
Every binding on the 651 paths shared between standards has a receipt per consumer.
The [generation test](../../../src/lib/evidence-generation.test.ts) exercises two different
target IDs and compatible plans on the same path. It checks zero scheduled work for
the second consumer and unchanged reviews.

**Same task and view.** The independent pilot had five same-split duplicate questions.
Only three corresponding solutions matched by task, and only two matched by PNG bytes.
The [shared renderer tests](../../../src/lib/evidence-render.test.ts) verify that a later
compatible solution links to the earlier solution alone. The [binding tests](../../../src/lib/evidence-manifest.test.ts)
reject unsupported labels and incompatible selections. The combined pool has no repeated
task across different exercises in one split. The 233 same-task question and solution
pairs within one exercise share their seed.

**Cross-split effects.** For `5.MD.A.1-convert-within-system~15ef46a4`, the independent
merge displaced the CCSS validation pair in `measure-conversion-to-smaller` and excluded
the KMK validation pair in `measure-conversion-bidirectional`. Both views now keep the
CCSS train and validation question and solution, eight images in total. Both have
Primary, ESA and MSA consumers. The [three independent solution collisions](#local-selection-and-split-findings)
each leave exactly one copy in the candidate.

| Solution SHA-256 prefix | Surviving CCSS solution | KMK evidence after adoption |
|---|---|---|
| `149a4f96` | `2.NBT.B.9-explain-strategies~8adcd14f`, train | Uses the same CCSS training pair. The old KMK validation draw retired. |
| `714ebad6` | `4.MD.A.1-convert-larger-to-smaller~cdecceb8`, validation | Uses the separate `5.MD.A.1-convert-within-system~b849740e` training pair. |
| `ab302487` | `5.MD.A.1-convert-within-system~c38cea16`, train | Uses the same CCSS training pair. The old KMK validation draw retired. |

The pilot retains train questions and solutions on all 60 paths. The number of
validation paths remained 14, but seven lost their independent validation pair
and seven others gained one from CCSS. The table identifies each changed path by
view and target suffix.

| View | Lost validation | Gained validation |
|---|---|---|
| `measure-conversion-bidirectional` | `8a0208b9`, `c38cea16` | `b849740e` |
| `measure-conversion-to-smaller` | `8a0208b9`, `c38cea16` | `b8f153a0` |
| `measure-conversion-derivation` | `ec78131c` | `721c4484` |
| `place-value-arithmetic-explanation` | `8adcd14f`, `dbec91bb` | `6436bff1`, `177cc5f3` |
| `operations-pattern-generation-practice` | — | `12fb579b` |
| `operations-pattern-generation-table` | — | `12fb579b` |

Across all stages the joint release has no cross-split content, task or PNG collisions.
Of 664 KMK paths, five inherit question-only links. The `48915191` request has a solution
through another view. Four of 615 groups have only question evidence across all paths,
`de328e3a` and `f9f6aed4` for line relations and `e3d69e70` and `152a1044` for shapes.
All four match the published CCSS evidence. Preserve those limits in coverage claims.

**Failure trials.** The [pool tests](../../../src/lib/evidence-pool.test.ts) confirm that
identical PNG bytes with conflicting labels or modes fail before visual QA. The three
same-split warnings in the candidate have consistent annotations. A new training solution
colliding with either mode of pinned validation fails without changing the pin. A new validation
solution colliding with training retries. The legacy independent merge keys an exercise by
its question and missed three of four synthetic question/solution collision combinations.
The shared audit detected all four. Keep this audit after the [clean rebuild](../../harness/release.md#prepare-a-pinned-snapshot)
through [consolidation](02-consolidation.md).

The [release selection tests](../../../src/lib/evidence-release.test.ts) and
[trace tests](../../../src/lib/release-evidence.test.ts) exercise missing datasets, missing
files, changed source snapshots and lost target aliases. Removing the `e5666e72` written
addition group from a copy of the joint index left two published files unindexed.
Both per-standard validators rejected the incomplete union. The KMK validator also
identified the missing production target. The trace named all three affected definitions,
`KMK.P22.i1.c7u-execute-written`, `KMK.ESA22.ie.h5x-written-calculation` and
`KMK.MSA22.im.a6r-written-calculation`. The verified candidate index stayed intact.

**Preview.** Tested both the pre-catalog and catalogued CCSS-only layouts against the
published index. Preview found 1,592 images covering 602 of 615 requests and 967 of 994
active KMK target IDs. All 14 fully covered entries showed **Samples found** in rows
and search. No KMK entry advertised **Released**. Switching back restored 467 CCSS
entries. The [display test](../../../src/standards-explorer/model.test.ts) also checks
the **Ready** state when evidence is missing.

To repeat the checks, run the [rehearsal](../../harness/release.md#rehearse-a-release)
with the Phase 3 baseline. Compare the published index by canonical requested labels and
the adopted paths by request, generator and view. Resolve each binding to its physical
sample key before comparing split, mode, image digest and QA key. Use both modes when
checking task and content fingerprints within a view. Run the linked regression suites
with `npm run test:all -- <test files>`. The candidate is ready for a separate promotion
decision. This rehearsal did not publish or change the public selection.

### 4C. Promote and recover

After the rehearsal, remove isolation in a dedicated change, retain the higher union order, then regenerate, merge and validate the actual candidate using the [release workflow](../../harness/release.md). Compare per-standard evidence, union rows and split findings with the rehearsal before publication. Keep the last complete tag and deployment reference. If promotion fails, restore that complete catalog and matching index together. For a future CCSS-only candidate, restore isolation and rebuild. Leave historical releases immutable.

Record the published revision, operational artifact and pin, source and review-cache revisions, and the previous deployment reference. Use these to start [Phase 5, infrastructure consolidation](02-consolidation.md). The first joint release can still have open Content packages.

#### Joint candidate and recovery record

**Local candidate.** The [KMK module](../../../src/spec/kmk/_module.ts) keeps order 200.
The release selection is `ccss,kmk`. The following records the tested feature checkout
before publication. The [published release record](#published-release-and-phase-5-handoff)
identifies the final source and deployment.

| Input | Verified value |
|---|---|
| Candidate and ontology | `v0.40.0-02` with `edugraph-ts` `v0.40.0` |
| Source checkout | `776d93d5e455fcaa1bfbff246ff18480d2321ce1` |
| Review cache | Git tree `62a1e0e88843ea6e4c676fa575eaaf8f582cf5f3` under `cache/vqa-validation`, last changed in `b920ecdf017f33301adb4fd097e48aa533c03881` |
| [Manifest pin](../../../data/release/shared-evidence.sha256) | `b39d0486d0a9db6c227485bc831c41f5dec548080a8a33b435084fb33744bd87` |
| Private local export | `evidence-b39d0486.tar.gz`, 256,666,984 bytes, SHA-256 `24a010471e430ae330aee709f2de1af5b9deb0eb99caec3f351db77a5b8395f3` |

The [shared planner](../../../src/lib/evidence-graph.ts) retained all 3,046 paths,
including 651 shared paths. Generation produced the committed pin. A separate empty-store
restore read that pin from Git. The strict offline audit verified 7,396 images. The export preserved
140 historical reviews. Both cache comparisons against `63fd4a6f` showed zero added
or changed images. No rendering or live QA was needed.

| Projection | Active IDs | Requested sets | Referenced images | Paths with training | Realized validation allocations |
|---|---:|---:|---:|---:|---:|
| CCSS | 2,652 | 2,547 | 7,364 | 3,033/3,033 | 681/750 |
| KMK | 994 | 615 | 1,624 | 664/664 | 150/173 |

The [evidence trace](../../../src/lib/release-evidence.ts) checked 3,268 CCSS and
1,078 KMK source-to-path associations against the Phase 3 baseline. Only the expected
eligibility flags changed. Both standards passed the strict label architecture audits.
The build and repository checks passed. Of 1,718 test files, 1,710 passed on the first
run. The eight that timed out passed serially with their original time limits.

The actual merge matched the [rehearsal](#rehearsal-record) byte for byte for both
metadata files and all 6,028 training and 1,368 validation images. No task crossed
splits. The same three groups of identical PNGs remained within one split with
consistent annotations. Both index checks passed. All 2,547 published CCSS groups
kept their samples. KMK reused 1,592 images and added 32 images and 13 requested
sets to the previous release. The joint index has 2,560 groups and 7,432 sample links.
Both coverage bundles and the 12 lenses passed validation. A local restore of all
12 staged GitHub assets reproduced the catalog with its matching index. The CCSS
Modeling hierarchy warning remains.

**Standards graph.** [PR #33](https://github.com/christian-bick/edugraph-dataset/pull/33)
merged by rebase at `bafe1aa0`. The integrated checkout at `dd7915a9` passed the graph
tests, schema validation and byte checks. The authored graph accounts for every group
in the promoted index. It includes 2,652 CCSS alternatives and 994 KMK alternatives
with evidence, plus 810 KMK implementation TODOs. Use the index for sample availability.
The release workflow verifies the graph, schema and manifest from the final source
before uploading the same files to both platforms.

**Recovery point.** [Dataset v0.40.0-01](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-01)
resolves to `7c736069ebee5a0e33cb6cb87bc9283919aba59c`. Its
[Hugging Face revision](https://huggingface.co/datasets/christian-bick/edugraph-exercises/tree/745936e690348c90dc1880035b1ab0cf18064bdc)
and [previous Firebase deployment](https://github.com/christian-bick/edugraph-dataset/actions/runs/52554106976/job/162614852590)
on `edugraph-coverage` were checked before promotion. The deployment ran from
`aefe6c088b8c8eabae73521408e05735ceac402a`. Its Latest uses the legacy CCSS triple
and index SHA-256 `878805e28334c4c5ffbe20f02dc849a4516e1cebdc54541991d8b87ad02ab424`.
The [restore procedure](../../harness/release.md#publish-and-deploy) accepted this
complete set and rejected a mismatched index before writing files. Roll back the
whole deployment together if needed. Keep both dataset tags immutable.

#### Clean and incremental generation

**Why the snapshot comparison was insufficient.** A verified snapshot can preserve
an output that a fresh planner cannot recover. At the promoted pin, replacing the
historical owners with label-derived IDs changed 3,036 of 3,046 physical IDs and first
question seeds in a simulation. It removed 547 validation allocations and added 559.
Those counts describe planner decisions. They do not measure pixel differences.

**Versioned inputs.** [The draw lock](../../../data/release/draw-lock.json) preserves
order, ownership, exhausted allocations, retry decisions, fallback solutions and
target links. The 7,396 slots include 525 later attempts, 233 solutions using the
question draw and 83 rows carrying explicit associations. Active review keys are
recomputed from annotations and image digests, independently of these decisions.
The [lock exporter](../../harness/generation.md#update-the-lock-after-a-change)
reproduced the tracked lock and manifest pin from the audited incremental result.

**Experiment.** Two independent Git clones used
`0ca6d59d60fed9274423a4dd3e445690d4b237f5` as their final source.
Both ran the same pinned Playwright 1.60.0 Linux/AMD64 image with the same dependencies.

1. The cold clone began without `out/`, an image cache or a restored store. Chromium
   rendered 7,396 slots from the checked-out inputs, with zero failed renders.
2. The incremental clone first used the Primary-only specs and reviews from `b09f89fe`
   with the same reconstruction code. Only the 7,373 distinct PNGs for that baseline
   were cached. It reproduced 7,376 rows on 3,038 paths at the original Primary pin
   `0653593fe0b0b946a8c6007680bb24f2789dfc2c4b34f7bc5ceac17848131c4b`.
   Checking out the final source introduced ESA, MSA, AHR and KMK promotion. The
   ordinary incremental planner ran against that earlier pool.

For each clone run the [clean generation and merge commands](../../harness/generation.md#reproduce-a-release-from-source)
from the final checkout. Retain the Primary pool in the incremental clone. Compare
the active manifest bytes from both stores, including every sample key, path,
fingerprint, QA key, selection and consumer binding. Compare the ordered train and
validation JSONL files and every PNG at its split-relative filename. Check the
cold renderer count separately to exclude a cache-only comparison.

The incremental run retained 7,376 rows and rendered 20 more on eight new paths.
The cold and incremental manifests were identical across all 58,605,960 bytes and
matched the promoted pin. They contained 7,396 distinct sample keys, 7,432 bindings
and 7,394 distinct active QA keys. Two samples reused another sample's verdict.
The 140 historical references remained separate. Neither run made a live QA request.

**Result.** Both offline audits passed for all 7,396 samples. The two merges preserved
every filename, split and PNG byte. There were no missing or extra PNGs. The ordered
metadata files also matched byte for byte, including their order from the rehearsal.

| Split | Identical PNGs | SHA-256 of both copies of `metadata.jsonl` |
|---|---:|---|
| Train | 6,028 | `2416787bd4c9b7aa64ff5143429c55514832b9c1a8e9445e63343a87c75e5d2e` |
| Validation | 1,368 | `04f230e0c14c6da9d7acc80c79ca7277ee6bbaa46fff20a016bef4fe917202fa` |

Both merges reported the same three groups of identical images within a split.
The subsequent CI, test and documentation commits left the compared generation inputs
unchanged. The combined build and repository checks passed. All 1,722 test files passed,
including seven that needed a serial rerun following timeouts. The 44 focused tests
covered all measured lines, branches, functions and statements in the four changed
generation modules. The optional GitHub cache download was tested with simulated
responses. It has not been used to publish an asset.

#### Published release and Phase 5 handoff

[Dataset `v0.40.0-02`](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-02)
is the first joint CCSS and KMK Content release. The annotated tag points to the
[validated main commit](https://github.com/christian-bick/edugraph-dataset/actions/runs/52576508820)
with ontology `v0.40.0`. Use the following identities for [Phase 5](02-consolidation.md).

| Published input or output | Verified revision or SHA-256 |
|---|---|
| Git source | `9caed2fe39f5300cb552ad8c29e71fea5ebaa799` |
| [Hugging Face dataset](https://huggingface.co/datasets/christian-bick/edugraph-exercises/tree/v0.40.0-02) | `a00f196d1c76afd274af885db89e77c7bf459526` |
| [Draw lock](../../../data/release/draw-lock.json) | `29af0e95cb2b8c8204b41ad0c080bbebfdccc6e2a031691827d0fccc6d4e79de` |
| [Shared manifest](../../../data/release/shared-evidence.sha256) | `b39d0486d0a9db6c227485bc831c41f5dec548080a8a33b435084fb33744bd87` |
| Review cache Git tree | `62a1e0e88843ea6e4c676fa575eaaf8f582cf5f3` |
| Published asset index | `a1524a16d753f546a0245acf327b3f51e4f30bbba1178ff03c5c8b8250d98701` |
| Published coverage catalog | `c380144a89d4acf2c7102ae752ebc1c78dea420148f16e87911389a16ae12fda` |

Two checkouts repeated the comparison at the tagged commit before publication.
One rendered all 7,396 images without a store or cache. The other retained 7,376
Primary-era samples and rendered 20 on eight new paths. All PNGs, both ordered
metadata files and the complete manifest matched byte for byte. Both offline
audits passed. The [release workflow](https://github.com/christian-bick/edugraph-dataset/actions/runs/52584997905)
independently rendered all 7,396 images, reproduced the pin and passed the offline
audit without requesting live reviews. The operational archive above remains a
recovery copy. The [PNG cache](../../harness/release.md#optional-image-cache) is disposable.

The public dataset matched all 6,028 training and 1,368 validation paths and image
digests. Both metadata files matched preflight. The graph, schema, release manifest
and lens catalog were identical on GitHub and Hugging Face. All 15 GitHub assets
passed digest verification. The [Firebase deployment](https://github.com/christian-bick/edugraph-dataset/actions/runs/52590130129)
served the same ten coverage files and asset index as a fresh local restore.
The previous CCSS-only release and its deployment remain the recovery point above.

## 6. Complete Content

**Deliverable.** Use the [consolidated pipeline](02-consolidation.md#handoff-to-phase-6) to resolve the packages recorded in Phase 3 until every in-scope KMK Content competency has verified release evidence. Prioritize packages that unblock several requirements or stages. Retain each source association throughout.

1. **Ontology packages.** Review the missing distinction and follow the [ontology workflow](../../../.agents/skills/update-ontology/SKILL.md). After the pinned dependency supports the change, recheck every affected competency. Move it to `implementationTodos` if a generator or view is still missing, or to `spec` once all permutations are supported.
2. **Implementation packages.** Follow the [implementation workflow](../../../.agents/skills/implement-spec/SKILL.md). Reuse or extend coherent generator and view families first. Verify the mathematical payload and the observable learner action before activating each complete competency.
3. **Recheck both standards.** Repeat the [batch review](#run-each-batch-through-the-existing-workflow) and [combined release checks](#4-publication) for affected work. Trace shared changes through CCSS and KMK matches, generated artifacts, retained samples and the published index.

At completion, reconcile each stage with its source inventory. Account for all in-scope competencies, with no pending analysis, unresolved TODOs or active permutations awaiting release evidence. Continue reporting full and partial exclusions separately. Record the verified Content release and comparison with the CCSS baseline before starting [Phase 7](03-processes.md#7-independent-processes).
