# Phase 3B. Shared generation and evidence

[Adoption plan](README.md) · [Primary pilot](02-content.md#primary-pilot-results) · [Content workflow](02-content.md#run-each-batch-through-the-existing-workflow)

**Historical record.** Phase 3B was [rehearsed locally](#handoff-to-phase-3c) and the [joint release](02-content.md#published-release-and-phase-5-handoff) shipped in Phase 4. The preview and one-time adoption commands below apply only to [the last migration-capable revision](../../harness/generation.md#existing-workspaces-and-migration). For a current checkout, use [shared recovery](../../harness/generation.md#selecting-and-recovering-a-snapshot).

**Place in the rollout.** Complete this infrastructure phase after the ten-entry Primary pilot and before preparing the remaining 36 Primary requirements. Keep KMK isolated throughout. Phase 4 owns promotion and publication. Implementation base is `51bd763b416c1e1ef786f9af2e6bb2a5409878eb`.

**Outcome.** Adding a curriculum that requests only existing work should add provenance and coverage with zero renders and zero live visual reviews. New mathematical requests enter the same generation pipeline regardless of standard or dimension. Keep English exercises and the existing review and release criteria.

## Baseline and acceptance experiment

Use the [frozen CCSS comparison](ccss-baseline.md) and unfiltered, strictly audited local snapshots of both specs. The original runs used ontology v0.40.0. Preserve the renderer, generation inputs, sample keys, seeds, attempts, split assignments, file paths and cache records. Verify the source revisions and input hashes before adopting any sample.

| Measurement | Existing data | Expected migration |
|---|---|---|
| CCSS requests | 2,652 authored permutations, 2,547 distinct | All associations, 7,364 unchanged images |
| KMK requests | 52 distinct, 60 generator/view matches | 49 shared requests across 57 matches, three additional requests across three matches |
| Questions and solutions | 148 pilot PNGs including 140 redundant draws | Reuse CCSS for both modes on 57 paths. Adopt six train and two validation PNGs from the existing written-algorithm examples. |
| Combined selection | Independent draws yielded 7,498 retained rows and three cross-split solution collisions | Expect 7,372 rows (6,008 train and 1,364 validation), zero CCSS displacement, zero cross-split leaks and no additional rendering or Gemini requests |

These are fixture expectations, never selection rules. Reproduce the comparison from current specs and snapshots. A missing file, obsolete plan or changed checklist must have a reason in the report. Record same-split warnings separately. Keep the original runs available for comparison and rollback.

## Identity and ownership

| Layer | Key and responsibility |
|---|---|
| Authored request | Preserve spec, standards dimension, source association and full target ID, including nonrepresentatives within a spec. Only active `spec` entries participate. Retain the source hierarchy, competency decisions and TODOs in their original catalogs. |
| Permutation | Group by [`labelSetKey`](../../../src/lib/label-set-identity.ts) over the complete normalized requested IRIs. The short ID suffix, inferred annotations, crosswalk, competency name and subset matches cannot establish identity. |
| Matched work | Resolve the generator and view for each permutation. Check the actual selection against each consumer's current plan. A raw plan hash includes the target ID. Use [selection admission](../../../src/lib/planned-generation.ts) for cross-target comparisons. |
| Physical sample | One stable production identity per required path, split, mode and instance. Pin the original sample key and replay information for existing draws. For genuinely new work derive a deterministic identity from the permutation, independent of the requesting curriculum. |
| Visual review | Reuse a passing record for the exact physical sample, bytes, checklist, label context and validation policy under the existing [cache contract](../../../src/lib/vqa-cache.ts). Preserve review history. Audit references separately. |

Sharing a permutation proves neither equivalence under TSPEC-8 nor complete competency coverage. Require explicit evidence for each requested action. If two actions collapse to one label set and the evidence is insufficient, investigate the missing distinction and keep the unsupported competency in its appropriate backlog. Processes will have their own targets and can use this same pool.

## Implementation sequence

### 1. Build the registry and a read-only planner

- Load eligible modules from [the spec catalog](../../../src/lib/spec-catalog.ts). Allow an explicit isolated consumer in local previews. An isolated module cannot change production owners, allocation or release membership.
- Validate each module independently. Join all normalized active targets to their production representatives, keeping every authored ID. Match the current catalog even for a newly authored spec with no generated dataset.
- Group the resulting work by exact request and generator/view. Inspect existing [snapshots](https://github.com/christian-bick/edugraph-dataset/blob/e20edf9e70a1a37bc7540d694fc2021a36fa41db/src/lib/dataset-store.ts) through their public APIs. Prefer a pinned owner, then eligible modules by union order and stable ID at bootstrap. Check both modes. A different view or incompatible replay must remain visible as an outstanding requirement.
- Report shared, unique, missing and incompatible work with source links, owners, splits and modes. Compare CCSS alone, both specs, reversed input order, a fully overlapping third spec and a clean consumer without a snapshot. Keep the planner independent of Docker, browser startup and live QA.

This first increment is an advisory report outside the generation and validation import graph. Predict zero affected pairs, unchanged rows, PNGs and QA records for both specs, no identity bump and no graph reset. Check library coverage, the real pilot report, the affected static checks and documentation.

#### Preview the migration

The [report](https://github.com/christian-bick/edugraph-dataset/blob/e20edf9e70a1a37bc7540d694fc2021a36fa41db/src/scripts/report-shared-evidence.ts) prints JSON to standard output. It reads the [current active specs and matching catalog](../../../src/lib/evidence-catalog.ts) and available local snapshots. The [planner](https://github.com/christian-bick/edugraph-dataset/blob/e20edf9e70a1a37bc7540d694fc2021a36fa41db/src/lib/shared-evidence.ts) projects associations in memory and builds a temporary asset index. No store, cache, release or source metadata is updated.

On the historical revision, run these commands from the repository root. The first selects eligible modules. The second simulates a KMK spec that has never been generated. The third offers both existing snapshots and [inspects the selected images](https://github.com/christian-bick/edugraph-dataset/blob/e20edf9e70a1a37bc7540d694fc2021a36fa41db/src/lib/evidence-inspection.ts).

```sh
npx vite-node -c vite.node.config.js src/scripts/report-shared-evidence.ts
npx vite-node -c vite.node.config.js src/scripts/report-shared-evidence.ts --spec=ccss,kmk --from=ccss
npx vite-node -c vite.node.config.js src/scripts/report-shared-evidence.ts --spec=ccss,kmk --inspect-images
```

Use `--details` to include every decision with its exact labels, generator and view, authored IDs, local plan hashes and physical sample references. By default the report expands only missing or problematic paths. With `--from`, every named source must have a snapshot. Without it, an absent snapshot supplies no evidence. Order follows eligibility, union order and module name. An isolated preview can consume eligible work and contribute its own unique work in the explicit preview only.

| Result | Interpretation |
|---|---|
| `adopt` | Complete physical training pair with compatible replay. Retain the owner's actual validation allocation. |
| `linked` | The historical draw exhausted its attempts. Keep only the recorded mode on an existing retained sample. No new physical pair is implied. |
| `missing` | No eligible stored evidence for a matched path. This is potential generation work, counted before split allocation. |
| `incompatible` or `rejectedConsumers` | Inspect the listed issue before reuse. An unsupported consumer cannot add its association to a valid source. |
| `unmatched` or `missingFromIndex` | Check targets with no current path or no exact indexed evidence separately. A label-set hit alone cannot establish that every path is satisfied. |

#### Pilot preview results

The source generations were CCSS `6ee90f5ab03addfb4465909fdd3e2ac7279456aac16046beca5629420730bd2e` and KMK `2f2c96c005483c613bd39a92ab8626533fdcb492fea97a465d9d7c3685bb2054`. Separate `npm run audit:dataset -- --spec=ccss` and `--spec=kmk` runs confirmed fresh inputs and passing QA records for 7,364 and 148 images respectively. The preview itself cannot certify source freshness or QA.

| Inputs | Observed selection |
|---|---|
| Default | CCSS only, 7,364 physical images |
| Both specs, CCSS snapshot alone | 57 reused KMK paths. Only the three `KMK.P22.i1.c7u-execute-written` permutations lack evidence. |
| Both snapshots | All 2,550 requested sets indexed. 3,004 direct paths and 32 linked paths. 140 cross-standard image associations and eight KMK images retained. No missing or incompatible paths. |
| Physical inspection | 6,008 train and 1,364 validation images. Zero byte conflicts, cross-split content leaks or redundant tasks. Three existing same-split CCSS byte warnings remain. |

The planner checks 90 historical links separately. Of these, 54 refer to the same physical sample, four supplement an existing pair and 32 are the only evidence for a path (22 questions and ten solutions). Never multiply physical counts by these references. This comparison took zero renders and zero live QA calls. It is a preview of migration, with no change to publication eligibility.

### 2. Adopt existing artifacts transactionally

- Verify snapshot freshness, renderer identity, byte integrity and exact passing offline audit results before reuse. Join the eligible rows with current requirements and [target associations](../../../src/lib/dataset-merge.ts). Verify admission on the question and solution separately, including rows already representing multiple targets.
- Persist a versioned ownership manifest pointing at immutable physical artifacts. Store logical associations separately from the original generation rows. Include request IDs, plan receipts, source snapshot digests, split, mode, instance and validation references. Pins survive reorder, additional consumers and removal of the original author while evidence is still required.
- Stage a new manifest, verify all references, then atomically publish a single pointer. On interruption retain the previous complete snapshot. Keep shared references reachable during store pruning. Do not copy PASS verdicts to synthetic IDs or delete old snapshots and caches to make the migration pass.
- Run a second import and compare manifests and physical content. Require stable results, including the eight existing KMK images. A legacy or missing replay remains unresolved until it can be verified.

### 3. Plan generation before drawing samples

- Feed [generation](../../../src/scripts/generate-dataset.ts) the shared work list before split allocation, preflight or rendering. Preserve the current `--spec` interface as a consumer selection. Resolve dependencies on shared evidence even on scoped runs. Keep existing split choices for reused work and allocate newly required instances once per physical identity.
- Make the dependency graph distinguish changes to references, QA context and render inputs. A new association updates only its projection. A new view requests only its missing work. If the checklist alone changes, retain the PNG and refresh only the affected judgments. Reuse an existing review after a rebuild only if its inputs and verdict still qualify.
- Keep train independent of validation. Reserve existing samples when drawing missing work, preserve question/solution pairing and deterministic retries, and account for exhausted validation draws. Preserve task and content fingerprint safeguards and byte checks for both modes, even across different requests. Report a conflict that cannot be resolved without disturbing the baseline.
- Compare full, affected, scoped and training-only runs. Simulate simultaneous consumers and interrupted writes. Repeating the same request must perform no new draws. Avoid changing the seed scheme or invalidating all historical pair hashes for a metadata migration.

### 4. Project evidence into QA, coverage and release

- Resolve QA through the pinned physical sample once. Keep the [strict offline audit](../../harness/validation.md) for all physical artifacts, and verify each consumer's reference, current plan and final annotation coverage. Reject stale, missing, failed, conflicting or orphaned records under the existing criteria. Keep live validation explicit and outside release jobs.
- Make affected generation, churn and split reports distinguish references from rendered files. A standard with all work shared can have zero local PNGs. Every required active match still needs evidence. Reconcile authored counts, distinct requests, reusable paths and unresolved work separately.
- Drive the merge and [asset index](../../../src/lib/asset-index-builder.ts) from the same selection. Retain all qualifying associations and project one public row per physical sample with `file_name`, `labels` and `solution`. Verify both standards in local Preview and verify the default release remains CCSS-only. Preserve source-specific coverage, exclusions and independent backlogs.
- Rehearse a clean CI restore from a pinned, integrity-checked artifact containing the operational manifest, replay metadata and canonical PNGs. Public training rows alone cannot reconstruct replay. Verify against committed QA records. A missing or corrupt artifact must produce an explicit recovery path, never silent mass regeneration or a live evaluation.

### 5. Rehearse and recover

| Experiment | Evidence to record |
|---|---|
| Add a spec containing only existing requests, with different IDs and order | No new samples or calls. Every consumer resolves both modes. Removing a reference retains evidence needed elsewhere. |
| Add a new permutation or a missing compatible path | Only the new work is scheduled. A second identical run is empty. |
| Same suffix, inferred labels, subset or rejected selection | No accidental sharing. Report the exact outstanding request and reason. |
| Stale cache, changed checklist, altered bytes or renderer | Separate validation-only changes from stale render inputs. Missing or corrupt evidence cannot pass by alias. |
| Split collision, including a solution-only collision | Preserve existing separation checks. Record any same-split redundancy and verify owner stability. |
| Abort migration or restore a previous release | Previous pointers, QA cache and release assets remain usable. Rebuilding the projection restores the same references. |

Use co-located tests and measured coverage for changed libraries. Follow the [harness change guide](../../harness/harness-changes.md) for each integration step and run the [policy inventory](../../harness/checks.md#human-approval-for-policy-changes) before modifying review surfaces. This plan changes no approval rules, CI gates or validation criteria. Obtain specific approval before such changes. Never reset a baseline to test reuse.

## Handoff to Phase 3C

The implementation started from the read-only planner at `2945a991` and the [two audited generations above](#pilot-preview-results). The operational manifest is pinned at `cad140155a612717942542bb03e633825eab10afa3e2d5b96ceb65a810e8c882`. The store and portable export are local generated artifacts. A fresh checkout needs the corresponding artifact or the original full snapshots and committed review caches. Public training metadata alone cannot recreate this pin.

| Rehearsal | Result |
|---|---|
| Adoption | 3,036 physical paths, including 32 single-mode historical paths. The 60 KMK paths use 57 existing CCSS matches and three KMK-only matches. All 148 pilot references resolve, 140 through CCSS and eight through the original KMK draws. |
| Integrity | 7,372 physical samples, split into 6,008 train and 1,364 validation. No displaced CCSS samples, conflicting bytes, cross-split leaks or repeated tasks. Three existing same-split CCSS byte warnings remain. |
| Review and churn | Strict offline audits for each standard verified all physical samples. All 140 superseded reviews remain in the rollback inventory. Churn against the pilot commit showed 7,364 stable CCSS images and 148 stable KMK references. Migration and repeat generation used zero renders and zero live calls. |
| Repetition | Affected, scoped, full, training-only and rebuilt graph runs returned the same pin. Adding a third in-memory curriculum with reversed requests and different IDs resolved all 52 requests, 60 paths and 148 references with zero scheduled draws. Removing it restored the original bindings. |
| Split allocation | All 60 KMK paths have training evidence. Of 15 validation allocations, 14 have an image. The original hundreds-bundle explanation exhausted its distinct draws. No extra sample was allocated to fill the gap. |
| Access and recovery | Export, offline restore into an empty store and rollback to the verified pin passed. An offline KMK bundling replay resolved to the CCSS owner with its original attempt and seed. Unit tests cover interruption, missing and corrupt evidence, stale plans, changed QA inputs and rejected selections. |
| Release and preview | The default merge contained 7,364 CCSS images. All 2,547 label groups and 7,400 asset references matched the frozen CCSS index. Local Preview indexed 2,550 groups and 7,372 images across the two standards. |

Before each authoring batch, [restore or verify the shared store](../../harness/generation.md#shared-evidence). Run the [offline audit](../../harness/validation.md#shared-samples) after incremental generation. The [remaining Primary requirements](02-content.md#remaining-primary-requirements) are the first batch to use the migrated pilot as a baseline. Keep promotion and CI artifact distribution in [Phase 4](02-content.md#4-publication).
