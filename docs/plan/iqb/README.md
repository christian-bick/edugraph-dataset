# IQB mathematics adoption plan

**Phase 5 complete.** The [joint release `v0.40.0-02`](02-content.md#published-release-and-phase-5-handoff) preserves all 7,364 published CCSS images and adds 32 images for KMK. The [four stage specs](02-content.md#phase-3-handoff) account for all 205 KMK Content requirements. Released exercises cover 14 fully and 127 partially. The other 64 have authored TODOs. [Clean and incremental builds](02-content.md#clean-and-incremental-generation) produced identical images, manifests and metadata. The [reader comparison](02-consolidation.md#phase-5b-reader-comparison) matched the [recovery baseline](02-consolidation.md#phase-5a-recovery-record). The [consumer comparison](02-consolidation.md#phase-5c-consumer-comparison) verified the operational commands using only shared evidence. The [release comparison](02-consolidation.md#phase-5d-release-comparison) verified byte-identical local and hosted builds, including all 7,396 images and 15 GitHub assets. [Phase 5E](02-consolidation.md#phase-5e-retirement-record) retired the independent stores and migration tools. Both standards retained the same physical evidence and reviews. [Phase 5F](02-consolidation.md#phase-5f-acceptance-and-recovery-record) verified all five generation modes, the joint release outputs and rollback to both prior releases. [Phase 6](02-content.md#6-complete-content) resumes in-scope KMK Content work.

Release and Preview include the [KMK Content inventory](../../../data/standards/kmk.json) alongside the [CCSS baseline](ccss-baseline.md). The [source updater](../../harness/standards-explorer.md#kmk-content-source) and registry use `kmk` for **Bildungsstandards der KMK**.

[Research and rights](research.md) · [Content crosswalk](crosswalk.csv) · [Backlog](../README.md)

## Order of work

Start with English exercises for KMK Content alongside CCSS. After the first joint publication, consolidate the infrastructure around the shared evidence store. Complete in-scope Content coverage on that pipeline before introducing Processes, then compare the evidence across dimensions.

| Phase | Deliverable | How to tell it is done |
|---|---|---|
| 1. [Sources and identity](01-foundation.md#1-sources-and-identity) | A standards dimension with Content as the default, a CCSS adapter and a pinned KMK Content source | The CCSS baseline survives the migration. The German source can be reproduced and inspected offline. |
| 2. [Coverage and explorer](01-foundation.md#2-coverage-and-explorer) | Independent navigation, backlog and coverage for each standard, built on the current explorer | A user can browse both Content hierarchies. Existing release links, sample states, cache reuse and keyboard navigation work. |
| 3A. [Primary pilot](02-content.md#primary-pilot-results) | Review ten KMK requirements and measure overlap with CCSS | Completed with 52 active requested sets, 49 shared with CCSS. |
| 3B. [Shared generation and evidence](02-shared-evidence.md) | Reuse compatible permutations, images and visual QA across standards | Migrate the pilot without rendering or live QA. Adding a fully overlapping standard schedules no new images. |
| 3C. [Remaining KMK Content specs](02-content.md#3-kmk-content-specs) | Extend the pilot to all of Primary, then ESA, MSA and AHR | Across all 205 requirements every competency has an active target, an implementation TODO, an ontology TODO or a justified exclusion. Existing capabilities support every active permutation. |
| 4. [Publication](02-content.md#4-publication) | A joint CCSS and KMK release with explicit remaining gaps | The merged dataset preserves CCSS evidence and supplies evidence for every active KMK permutation. Both backlogs remain visible and rollback is verified. |
| 5. [Infrastructure consolidation](02-consolidation.md) | Retire independent dataset generation and duplicate readers after the joint release | A clean checkout restores the published pin, passes every audit and reproduces the release with zero draws or live reviews. Incremental generation and rollback work from the shared store alone. |
| 6. [Complete Content](02-content.md#6-complete-content) | Resolve the KMK ontology and implementation packages in reviewed batches | Every in-scope competency has verified release evidence. Exclusions remain visible. |
| 7. [Independent Processes](03-processes.md#7-independent-processes) | IQB Processes and CCSS Mathematical Practice | Each has its own hierarchy, authored targets, backlog and statistics. Content totals remain independently reproducible. |
| 8. [Cross-dimensional analysis](03-processes.md#8-cross-dimensional-analysis) | A comparison of the two dimensions and their supporting exercises | Shared and missing evidence is explainable without changing either dimension’s coverage. |

The first joint release includes the **complete KMK Content spec inventory** and the **exercises already supported** by the shared generators and views. Open TODOs document remaining work and contribute no samples.

## Decisions that apply throughout

**Standard → Dimension → standard-specific hierarchy → competency → targets**

| Standard | Content | Processes |
|---|---|---|
| CCSS | Preserve existing grades, high school categories, domains, clusters and leaves. Current completion refers to in-scope Content. | Eight Standards for Mathematical Practice, with their own decomposition. |
| KMK, using IQB data | 205 source entries across four milestones. Preserve course levels and alternatives. | 126 source entries across primary, shared lower secondary and upper secondary. |

**Standards dimensions and ontology dimensions are independent.** Content and Processes can each use Area, Ability and Scope. Each active target needs at least one Area and one precise, observable Ability. Use Scope where it meaningfully distinguishes the task. Starting with an Area for Content or an Ability for Processes is a useful authoring emphasis. It imposes no quotas or restrictions on label choice. See [TSPEC-6, TSPEC-13 and TSPEC-14](../../target-spec.md).

**Coverage follows authored competencies.** A process can use a mathematical context already present in Content. It needs its own review, target and supporting evidence. The [crosswalk](crosswalk.csv) records a manual comparison of Content only. It has no role in generation, coverage assignment or acceptance.

**Use English throughout.** Keep prompts, solutions, authored descriptions, interface and dataset language in English. Retain the original source identifiers, editions and references. German localization is deferred. Make no changes to renderer locale or language-specific evidence for this rollout.

**Share mathematical work.** Keep one spec module and an independent coverage projection per standard. Phase 3B introduces one shared pool of physical samples behind these projections. Keep provenance for every source competency, one release union, one asset index, the three public metadata fields and the existing label-lens contract.

## How to start an implementation phase

1. Recheck the relevant paths against the implementation base. Record the base commit and expected outputs for that phase. The standard key is `kmk`. See the [explorer snapshot contract](../../harness/standards-explorer.md#coverage-catalog) and [command reference](../../commands.md).
2. For shared code, follow [module dependencies](../../harness/module-dependencies.md) and [harness change guidance](../../harness/harness-changes.md). Plan co-located tests for changed library modules, integration tests at consumer boundaries and coverage measurements for the changed code. Document changes in their owning guides.
3. For each new target batch use the existing [two-pass workflow](../../../.agents/skills/create-spec-from-standard/SKILL.md), [plan template](../../target-spec-plan-template.md) and [content-authoring workflow](../../content-authoring.md). This roadmap does not approve any target batch.
4. Apply the [policy change inventory and human approval procedure](../../harness/checks.md#human-approval-for-policy-changes) before changing any review rules, CI gates, permissions or instructions. The planned checks below describe what to verify during implementation. They introduce no new repository policy.

The [pilot comparison](02-content.md#primary-pilot-results) identified cross-split solution duplicates. Verify both modes again during the [infrastructure handoff](02-shared-evidence.md#handoff-to-phase-3c) and at joint release.
