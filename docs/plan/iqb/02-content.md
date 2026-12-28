# Content pilot, publication and completion

[Adoption plan](README.md) · [Sources and explorer](01-foundation.md) · [Processes and analysis](03-processes.md)

## 3. Primary pilot

**Deliverable.** An isolated KMK Content module, a reviewed set of ten primary source entries and a comparison with the same CCSS build. Phase 1 supplies stable source IDs. Phase 2 supplies the preview and coverage checks. Start with the mathematical work, then inspect the [crosswalk](crosswalk.csv) for existing capabilities.

### Pilot selection

These are source entries in the [primary Content vocabulary](research.md#source-material). Individual entries may split into several competencies. The questions identify decisions for the future authoring plan.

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

The pilot deliberately samples likely reuse and missing capabilities. It omits the space and shape strand. Include that strand in the next primary batch and avoid extrapolating a pilot percentage to all 205 entries.

### Run each batch through the existing workflow

1. **Bootstrap the module.** Propose `src/spec/kmk/_module.ts` with `isolated = true` and `unionOrder = 200`. CCSS currently defaults to 100. The [catalog](../../../src/lib/spec-catalog.ts) scans direct TypeScript children and skips underscore-prefixed files. Use flat, stage-specific files. Start with module metadata and the accepted source tree so the initial matching baseline can be empty, with no executable draft targets. Check the empty-module path before relying on it.
2. **Plan before authoring.** Follow the [two-pass skill](../../../.agents/skills/create-spec-from-standard/SKILL.md) and [template](../../target-spec-plan-template.md) for each file or reviewed batch. Capture the matching baseline in the prescribed workspace. Consult each source leaf and parent qualifiers. Identify distinct competencies, required visual or textual evidence, labels and ownership. Name anticipated generator/view matches and boundaries, implementation packages and ontology questions. Stop for plan review before editing targets.
3. **Implement only the approved target batch.** Apply [TSPEC-1 through TSPEC-10, TSPEC-13 and TSPEC-14](../../target-spec.md). Keep one disposition per competency. Use `spec` for fully supported work, `implementationTodos` for missing capabilities, `ontologyTodos` for gaps in expressibility and `beyondScope` for demands the medium cannot evidence. Decompose bundled statements on pedagogical grounds. Never split one requirement at the limit of current support.
4. **Inspect matches and identity.** Run the [matching diff, distinctness analysis and standards checks](../../harness/targets-matching.md). Explain every changed pair. Inspect extra matches and near collisions, including the case where two targets share all label combinations but demand different actions. Use declared equivalence within a module only for complete mutual identity under TSPEC-8. Compare CCSS and KMK independently for reuse. Leave the crosswalk outside validation and generation.
5. **Resolve gaps in focused follow-ups.** Reuse shared generators for mathematical payloads and views for observable actions. Extend a coherent family before adding a new one. Check the [existing ontology terms](research.md#source-checks-for-the-importer) and eligibility first. Keep target authoring and resolution of implementation or ontology packages as separate reviewed steps. A shared module change can affect both standards, so inspect the affected matches and output for each.
6. **Verify.** Follow the [content completion sequence](../../content-authoring.md#inner-loop-and-completion-gate) for affected standards, including canonical generation, question and solution checks, live visual QA when needed, the strict offline audit, churn, splits and repository checks. Use an unfiltered baseline before relying on affected generation. Skip the production union merge while KMK is isolated (TSPEC-10). Keep any spot checks distinct from full batch verification.

### Pilot measurements

Record the source revisions, content commit, pinned ontology and renderer, and whether figures are planned, matched, rendered or release-verified. Use one CCSS baseline for both sides of each comparison. Retain the per-competency reasons behind these summaries.

| Question | Count or compare | Important boundary |
|---|---|---|
| How much is semantically identical? | German in-scope competency definitions with the same work, action and domain as at least one CCSS definition, divided by reviewed in-scope German definitions | Record narrower, broader, partial, unresolved and new cases separately. Count a German competency once even with many US counterparts. |
| How much is structurally identical? | Unique normalized KMK requested label sets also requested by CCSS, divided by all unique active KMK sets | Use `normalizeTargetLabels` and `labelSetKey`. Report pre-deduplication definition counts too. Matching labels alone prove no semantic equivalence. |
| How much works unchanged? | Reviewed in-scope competencies supported in full by existing generator/view pairs and verified artifacts | Separate unchanged, extended, new and still unsupported work. Count exclusions outside the denominator. |
| How much new data results? | CCSS-only selection versus CCSS followed by KMK, by split and mode | Separate additional retained rows, shared evidence, drops and displaced CCSS rows. Report question and solution images separately. |

[buildAssetIndexBundle](../../../src/lib/asset-index-builder.ts) accepts an explicit ordered `specNames` list. Use this library path in a local integration test to simulate the union with both generated datasets present. Compare with CCSS alone. A plain union command uses module metadata and excludes the isolated pilot. Exercise both cases. The default local refresh follows union membership too. For a local pilot preview, pass the explicit selection through the snapshot builder and record it in the snapshot identity. Keep that selection confined to development.

**Pilot review.** Present the per-entry dispositions, verification results, gap packages, sample examples and measured union effects. Decide which capabilities to share and which gaps to tackle first. The preliminary 67 close, 110 partial and 28 gap figures concern source entries across the whole catalog. They are not pilot acceptance thresholds.

## 4. Publication

**Deliverable.** A verified path for combined releases. Keep the prior CCSS-only release usable throughout. This phase describes future workflow changes and release rehearsals. Follow the [approval procedure](../../harness/checks.md#human-approval-for-policy-changes) for changes to checks, actions and CI.

### 4A. Rehearse the combined build

- Extend [Validate Main](../../../.github/workflows/validate.yml) and the [quality action](../../../.github/actions/quality-gates/action.yml) to check all participating specs, including the isolated pilot when present. Run shared build and test work once. Rebuild and validate every advertised Preview bundle. Separate the list of standards under development from those eligible for the union.
- In the [release job](../../../.github/workflows/release.yml), resolve eligible modules in declared order. Generate and strictly audit each in the same workspace before merging once. The existing [generation](../../../.github/actions/generate-dataset/action.yml) and [audit](../../../.github/actions/audit-release-dataset/action.yml) actions take one spec at a time. Keep live QA out of the release job.
- Keep one label-lens catalog, one merged dataset and one asset index. Validate the index separately with each included `--spec`. Validate every advertised dimension’s authored associations against the selected evidence as well as the production representatives. Compare the candidate merge to the pilot replay. Retain the existing public `file_name`, `labels` and `solution` fields.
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

Use the same review and verification cycle for each batch. Tackle domains with common dependencies together while preserving individual source associations. Each row below describes an authoring sequence, with the original screen shown as close / partial / gap.

| Batch | Source entries | Initial work and completion evidence |
|---|---:|---|
| Primary | 46 · 17 / 29 / 0 | Finish the remaining 36 after the pilot. Include space and shape, physical measurement versus instrument readings, and data collection versus interpretation. Check all five strands and all pilot follow-ups. |
| ESA and MSA | 52 · 19 / 29 / 4 and 60 · 19 / 37 / 4 | Work by common strand. Review the 24 identical wordings once for reuse, retaining separate decisions and identifiers. Test direct versus inverse proportion, appropriate tool evidence, contextual modelling in both directions and digital algorithm implementation. |
| AHR | 47 · 12 / 15 / 20 | Begin with functions, systems and statistics that have existing candidates. Plan dedicated work for calculus, analytic geometry in space, matrix processes and probability. Separate basic requirements from advanced additions. Exercise the permitted A1/A2 and B1/B2 paths without treating all alternatives as simultaneous requirements. |

For each milestone compare the exact source inventory to the reviewed dispositions, and the active permutations to their matched and published evidence. Report analysis gaps, implementation and ontology backlogs, full and partial exclusions and remaining Ready items separately. Do not equate an entry with one supported competency to completion of all of its requirements. Record the verified Content release and comparison with the CCSS baseline before starting [Phase 6](03-processes.md).
