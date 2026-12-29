# Phase 5. Infrastructure consolidation

[Adoption plan](README.md) · [Shared evidence rehearsal](02-shared-evidence.md#handoff-to-phase-3c) · [Joint publication](02-content.md#4-publication) · [Complete Content](02-content.md#6-complete-content)

**Status.** Planned. Start after the first joint CCSS and KMK Content release has been published and recovered successfully. Open Content TODOs can remain. Complete this work before resuming the Content packages in Phase 6 and introducing [Processes in Phase 7](03-processes.md#7-independent-processes).

**Outcome.** One shared store supplies generation, replay, visual QA, audits, reporting, release and local Preview. A standard selects the authored requirements and their evidence. Adding a standard that requests only existing work changes associations and coverage with zero renders and zero live reviews.

## What stays separate

| Responsibility | Preserve during consolidation |
|---|---|
| Authorship | Each standard owns its source hierarchy, competencies, target IDs, exclusions, TODOs and coverage denominators. Carry the standards dimension on every association. Existing entries default to `content`. |
| Physical work | Match the complete normalized requested IRIs and generator/view path. Check admission of the recorded selection for every consumer. Preserve the physical owner, key, split, mode, instance, replay, fingerprints, PNG digest and review context. |
| QA and replay | Keep existing physical cache namespaces, including historical owners, until their references can be resolved without rewriting judgments. A consumer can own zero images. A single-mode link grants credit only for that mode, while both physical modes remain auditable. |
| Publication | Materialize one eligible union and one asset index. Keep `file_name`, `labels` and `solution` as the public row fields. Keep unpublished consumers out of Release. Preview may include them explicitly. |
| Recovery | Keep the immutable operational snapshot, matching source and cache revisions, and previous release assets. Public JSONL and PNGs alone cannot reconstruct the generation recipes. |

Keep curriculum changes, new exercises, ontology changes, reviewer changes and Processes authoring out of the consolidation diff. Treat an unexpected change to an existing exercise or coverage result as a discrepancy to investigate.

## 5A. Prove the published baseline can stand alone

1. Record the Phase 4 tag, Git commit, ontology version, renderer identity, operational artifact location and trusted manifest pin. Record the asset index and coverage catalog revisions, deployment reference and the preceding recoverable release. Use the actual joint release as the baseline. The [Phase 3B counts](02-shared-evidence.md#handoff-to-phase-3c) describe only the pilot.
2. In a clean checkout of that revision, restore the pinned artifact with the matching committed QA records. Start with no `out/dataset-<spec>/`, `out/.dataset-store/`, materialized union or explorer snapshot. Use the [restore and audit procedure](../../harness/generation.md#shared-evidence). Run the same rehearsal on a clean CI runner.
3. Save a machine-readable comparison under `temp/iqb-consolidation/`. For each standard record the source and competency IDs, dispositions, target aliases, normalized requests, current plans, bindings, split allocations, missing validation draws and coverage statistics. For each physical sample record the owner, key, recipe, bytes, annotation labels and QA key. Capture public rows, index groups, associations, warnings and label lenses. Compare by stable identities and preserve order where it affects selection. Separate volatile timestamps from substantive differences.
4. Rebuild the graph, reproduce the merge and verify the index for each eligible standard. Rehearse a small, isolated incremental change and a second identical run. Restore the original pin and compare again. Exercise rollback to the previous deployment with its own matching checkout and caches.

**Stop before removing fallbacks** if the artifact cannot be retrieved independently, a required audit skips work, or reproducibility depends on a developer's old folders. Repair the Phase 4 recovery path first. Keep generated stores and credentials out of Git.

## 5B. Consolidate access to snapshots and projections

Start from the [current pool](../../../src/lib/evidence-pool.ts), [manifest](../../../src/lib/evidence-manifest.ts) and [store](../../../src/lib/evidence-store.ts). Trace their callers again at the implementation commit. The paths below describe the Phase 3B starting point.

1. Resolve the active pin once per operation. Pass the same immutable snapshot through planning, audit, projection and output. Verify the expected pin across the host/container boundary and before publishing. Retain the writer lock and atomic pointer update. A concurrent change requires a fresh plan.
2. Expose a physical sample lookup for replay and QA, a consumer projection for coverage and reports, and an eligible projection for release. Reuse the same binding and owner resolution in all three. Keep projected target IDs out of physical replay and cache lookups. Preserve all authored aliases even when a representative retires.
3. Separate graph construction and annotation inspection from the independent store. Replace the `emptyDatasetSnapshot` adapters in [graph planning](../../../src/lib/evidence-graph.ts) and the pool with the narrow input types their readers need. Keep reusable dependency discovery, matching, row checks, serialization and rendering primitives. Trace the imports of [dataset-manifest.ts](../../../src/lib/dataset-manifest.ts) before retiring any supporting code.
4. Centralize behavior for a missing store. Source-only matching and authoring checks can run without generated data. Commands requiring existing evidence must surface a restore instruction for absent, unreadable, corrupt or incompatible pins. Keep first-time creation of a genuinely new pool explicit and separate from recovery. An ordinary generation run must never silently rebuild a published dataset from scratch.

**Checkpoint.** Compare both readers against the same immutable inputs while the compatibility path still exists. Require equal decisions on the shared selection and explain the intentional differences from the old independent draws. Never use the obsolete pilot union as the expected output.

## 5C. Move every consumer before deleting the old path

| Area and starting points | Implementation and proof |
|---|---|
| [Host](../../../src/scripts/generate-dataset-container.ts) and [container](../../../src/scripts/generate-dataset.ts) | Keep CLI parsing, Docker setup and the canonical rendering boundary. Route full, affected, scoped, rebuilt and training-only runs through one [shared planner](../../../src/lib/evidence-generation.ts). Reserve existing draws across consumers. Reject incomplete scopes before drawing. Resume validation without redrawing linked training work. Document recovery for any retired reset option. |
| [Validation](../../../src/scripts/validate-dataset.ts), [QA](../../../src/lib/evidence-qa.ts) and [sample replay](../../../src/scripts/test-sample.ts) | Resolve each physical judgment once. Keep offline audit, explicit live validation and report-only behavior distinct. Test both a physical key and a curriculum alias. Preserve [fresh target debugging](../../../src/scripts/test-target.ts) for unpublished work without treating a debug draw as reviewed evidence. |
| [Repository checks](../../../src/scripts/check-all.ts), [splits](../../../src/lib/split-integrity-check.ts) and [annotations](../../../src/lib/label-dependency-inspection.ts) | Remove discovery by per-spec folder existence. Enumerate the expected consumers, verify every binding and inspect physical pairs once. In a restored workspace assert nonzero inspected counts and inject an invalid row to prove the checks execute. Keep explicit source-only behavior when no dataset is expected. |
| [Standards validation](../../../src/lib/standards-validation.ts), [label architecture](../../../src/scripts/audit-label-architecture.ts) and [scope completeness](../../../src/scripts/audit-scope-completeness.ts) | Replace dependencies on saved per-spec matching graphs with verified shared inputs or fresh source matching. Compare clean and cached results after changing one target, a capability and an ontology input. |
| [Coverage reports](../../../src/lib/coverage-report.ts), [image audits](../../../src/scripts/audit-dataset-images.ts), [splits and churn](../../../src/lib/evidence-reports.ts) | Use the requested standard's references for logical counts and physical identities for byte and churn comparisons. Keep `--spec=union` checks pointed at the materialized public files. Compare actual missing paths as well as totals. |
| [Merge](../../../src/scripts/merge-dataset.ts), [index](../../../src/lib/asset-index-builder.ts) and [local Preview](../../../src/scripts/refresh-local-explorer.ts) | Use [one verified selection](../../../src/lib/evidence-release.ts) for merge and index. Remove the second question-based deduplication pass. Check both modes. Keep the previous complete output available on failure. Invalidate local snapshots when the evidence pin changes. |

Keep existing user-facing commands where they express distinct operations. Make the scripts thin callers of shared library functions. Before merging helpers, compare their inputs, error handling and outputs. A strict release audit must still reject problems that a diagnostic report can display.

## 5D. Simplify CI, publication and restoration

- Recheck the [generation action](../../../.github/actions/generate-dataset/action.yml), [release audit](../../../.github/actions/audit-release-dataset/action.yml), [quality checks](../../../.github/actions/quality-gates/action.yml) and [release workflow](../../../.github/workflows/release.yml) after Phase 4. Remove remaining requirements for one generated folder or one QA cache per consumer.
- Restore one trusted pin per job and verify its integrity before use. Plan once across all eligible modules. Render only genuinely missing work in the canonical environment. Keep live visual QA outside publication. Reject unreviewed output. Verify every consumer's references, merge once, validate the index separately for each eligible spec and publish one consistent catalog.
- Prove that the same source revision, policy inputs and pin produce the same release locally and in CI. A wrong pin, missing artifact or stale cache must stop the job before upload. Preserve access to older CCSS-only releases and the documented [deployment rollback](02-content.md#4c-promote-and-recover).

## 5E. Retire migration code and independent storage

1. Inventory callers in scripts, libraries, tests, workflows, documentation and agent skills. Search for `readDatasetSnapshot`, `beginDatasetStoreTransaction`, `.dataset-store`, `out/dataset-` and branches that accept a missing pool. Classify each hit as operational, historical or still required for QA ownership. Do not remove historical cache paths by name alone.
2. Remove independent writers and runtime fallback branches after all readers pass the clean-store tests. Retire the [migration preview](../../../src/scripts/report-shared-evidence.ts) and one-time adoption path once every supported environment can restore a published pin. Preserve the last migration-capable Git revision and runbook. Keep the shared planner used by current generation, plus audit, export, restore and rollback in the [management command](../../../src/scripts/shared-evidence.ts).
3. Review [store retention](../../../src/lib/store-retention.ts) separately. Trace reachability from the active pin, retained releases, rollback pins and in-progress writes. A PNG can serve several manifests. Report proposed removals in a dry run, reject unknown references and active writers, and recheck under lock. Test on disposable copies. Keep explorer snapshot retention independent. Removing code does not authorize deleting old datasets or historical reviews.
4. Update the command reference, harness guides, release instructions and troubleshooting paths. Preserve tests of shared behavior and historical compatibility. Remove tests specific to retired writers only after their relevant guarantees have replacement coverage.

## 5F. Acceptance and recovery

Use a separate reviewable change for each step. Follow the [harness change guide](../../harness/harness-changes.md) and [policy inventory and human approval procedure](../../harness/checks.md#human-approval-for-policy-changes) before editing protected surfaces. This plan grants no new permissions or changes to review criteria.

| Experiment | Expected observation |
|---|---|
| Restore and repeat full, affected, scoped, training-only and graph rebuild runs | Same pin on unchanged inputs, zero rendered images, zero live calls, unchanged PNGs, seeds, attempts, split membership and QA keys. |
| Add a fully overlapping consumer, reorder IDs, then remove the original author | Each surviving association resolves through the original physical identity. No duplicate draws or copied verdicts. A consumer with no local cache passes only with verified owners. |
| Add one new path, then repeat | Only the new path's required pairs are scheduled. A second run schedules none. A checklist-only change preserves bytes and invalidates only the affected judgments. Use test doubles for live calls. |
| Corrupt a PNG, remove a binding, substitute an incompatible selection or add an orphaned QA record | The relevant checks fail with the responsible owner or consumer. Missing, stale, incomplete and failing reviews still block release. |
| Inject a solution-only cross-split collision, interrupt a writer or race two publishers | The attempted publication fails safely. Previously pinned evidence and release assets remain usable. |
| Restore the previous release, then return to the candidate | The matching revision and caches reproduce each selection. No independent dataset directory is required for the consolidated candidate. |

Run co-located tests and measure coverage of every changed library. Exercise the public commands in a clean workspace. Run `npm run check`, `npm run check:affected -- --base=<base> --rebuild-graph`, `npm run test:all` and `npm run check:docs`. For each eligible standard run `audit:dataset`, `audit:images`, `report:splits`, `report:coverage` and `report:churn`. Run the [joint release rehearsal](02-content.md#4a-rehearse-the-combined-build) without publishing. Compare results with 5A, including physical counts, association counts, per-standard backlogs and both explorer channels.

## Handoff to Phase 6

Record the before and after commits, verified release and operational pin, reproducible restore steps, comparison results, removed entry points, any remaining compatibility readers and their reason, and rollback evidence. If a batch fails, revert that batch and restore its matching pin and caches. Keep the last working release active throughout.

Resume [Content completion](02-content.md#6-complete-content) with one shared pipeline. Leave new Processes sources, authoring, navigation and statistics to [Phase 7](03-processes.md#7-independent-processes). The eventual dimension selector changes the logical projection only. Neither dimension needs its own physical dataset.
