# IQB mathematics adoption plan

**Status — planned.** This is a roadmap for adding the German KMK Bildungsstandards through IQB’s published vocabularies. The technical baseline is [`bb861e4d`](https://github.com/christian-bick/edugraph-dataset/commit/bb861e4dc91db011f9204dae8a58d42932f150d1), including the [December explorer update](../../history/017-standards-explorer.md). Implementation has not started.

[Research and rights](research.md) · [Content crosswalk](crosswalk.csv) · [Backlog](../README.md)

## Order of work

Start with English exercises for KMK Content alongside CCSS. Use the same target model and generation pipeline for both. Introduce Processes only after Content coverage, then compare the evidence across dimensions.

| Phase | Deliverable | How to tell it is done |
|---|---|---|
| 1. [Sources and identity](01-foundation.md#1-sources-and-identity) | A standards dimension with Content as the default, a CCSS adapter and a pinned KMK Content source | The CCSS baseline survives the migration. The German source can be reproduced and inspected offline. |
| 2. [Coverage and explorer](01-foundation.md#2-coverage-and-explorer) | Independent navigation, backlog and coverage for each standard, built on the current explorer | A user can browse both Content hierarchies. Existing release links, sample states, cache reuse and keyboard navigation work. |
| 3. [Primary pilot](02-content.md#3-primary-pilot) | Ten source entries reviewed and exercised in an isolated KMK module | The pilot accounts for each competency, separates reuse from new work and measures the effect on the union. |
| 4. [Publication](02-content.md#4-publication) | A repeatable release path for both standards | The combined release candidate preserves CCSS evidence, carries exact evidence for every active KMK target and supports rollback. |
| 5. [Complete Content](02-content.md#5-complete-content) | Primary, ESA, MSA and AHR Content covered in reviewed batches | Every source entry has reviewed dispositions and every in-scope competency has verified evidence. Exclusions remain visible. |
| 6. [Independent Processes](03-processes.md#6-independent-processes) | IQB Processes and CCSS Mathematical Practice | Each has its own hierarchy, authored targets, backlog and statistics. Content totals remain independently reproducible. |
| 7. [Cross-dimensional analysis](03-processes.md#7-cross-dimensional-analysis) | A comparison of the two dimensions and their supporting exercises | Shared and missing evidence is explainable without changing either dimension’s coverage. |

Phases 1–5 form the Content rollout. Source review and CCSS baseline capture can proceed together. The release work can be prepared during the pilot. Keep KMK isolated until the joint selection is verified. A release may include an incomplete catalog if its backlog and scope are explicit and every active permutation is evidenced. Report completion separately from release eligibility.

## Decisions that apply throughout

**Standard → Dimension → standard-specific hierarchy → competency → targets**

| Standard | Content | Processes |
|---|---|---|
| CCSS | Preserve existing grades, high school categories, domains, clusters and leaves. Current completion refers to in-scope Content. | Eight Standards for Mathematical Practice, with their own decomposition. |
| KMK, using IQB data | 205 source entries across four milestones. Preserve course levels and alternatives. | 126 source entries across primary, shared lower secondary and upper secondary. |

**Standards dimensions and ontology dimensions are independent.** Content and Processes can each use Area, Ability and Scope. Each active target needs at least one Area and one precise, observable Ability. Use Scope where it meaningfully distinguishes the task. Starting with an Area for Content or an Ability for Processes is a useful authoring emphasis. It imposes no quotas or restrictions on label choice. See [TSPEC-6, TSPEC-13 and TSPEC-14](../../target-spec.md).

**Coverage follows authored competencies.** A process can use a mathematical context already present in Content. It needs its own review, target and supporting evidence. The [crosswalk](crosswalk.csv) records a manual comparison of Content only. It has no role in generation, coverage assignment or acceptance.

**Use English throughout.** Keep prompts, solutions, authored descriptions, interface and dataset language in English. Retain the original source identifiers, editions and references. German localization is deferred. Make no changes to renderer locale or language-specific evidence for this rollout.

**Share mathematical work.** Use one spec module and one generated dataset per standard, one release union and one asset index. Keep provenance for every source competency when target permutations or physical samples are shared. Preserve the three public metadata fields and the existing label-lens contract.

## How to start an implementation phase

1. Recheck the relevant paths against the implementation base. Record the base commit and expected outputs for that phase. The named module `kmk`, file layout and snapshot design below are proposals. Existing commands are described in the [command reference](../../commands.md).
2. For shared code, follow [module dependencies](../../harness/module-dependencies.md) and [harness change guidance](../../harness/harness-changes.md). Plan co-located tests for changed library modules, integration tests at consumer boundaries and coverage measurements for the changed code. Document changes in their owning guides.
3. For each new target batch use the existing [two-pass workflow](../../../.agents/skills/create-spec-from-standard/SKILL.md), [plan template](../../target-spec-plan-template.md) and [content-authoring workflow](../../content-authoring.md). This roadmap does not approve any target batch.
4. Apply the [policy change inventory and human approval procedure](../../harness/checks.md#human-approval-for-policy-changes) before changing any review rules, CI gates, permissions or instructions. The planned checks below describe what to verify during implementation. They introduce no new repository policy.

The first useful implementation deliverable is a reproducible CCSS baseline and a source inventory for KMK Content. It should be possible to review the 205 source identities and their applicability before authoring a single German competency.
