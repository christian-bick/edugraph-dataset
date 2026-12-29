# Phase 5. Infrastructure consolidation

[Adoption plan](README.md) · [Shared evidence rehearsal](02-shared-evidence.md#handoff-to-phase-3c) · [Joint publication](02-content.md#4-publication) · [Complete Content](02-content.md#6-complete-content)

**Status.** Phase 5A verified recovery of the [first joint release](02-content.md#published-release-and-phase-5-handoff) locally and on hosted CI. [Phase 5B](#phase-5b-reader-comparison) verified the new readers against that baseline. [Phase 5C](#phase-5c-consumer-comparison) moved the remaining commands to shared evidence and current source matching. [Phase 5D](#5d-simplify-ci-publication-and-restoration) addresses automation before the compatibility code is retired. Complete consolidation before resuming Content packages in Phase 6 and introducing [Processes in Phase 7](03-processes.md#7-independent-processes).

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

### Phase 5A recovery record

The [published baseline](02-content.md#published-release-and-phase-5-handoff) is
`v0.40.0-02` at `9caed2fe39f5300cb552ad8c29e71fea5ebaa799`, with ontology
`v0.40.0`. That record identifies the draw lock, review cache, release index,
catalog and Firebase deployment. The renderer is
`playwright-1.60.0-noble-linux-amd64@sha256:9bd26ad900bb5e0f4dee75839e957a89ae89c2b7ab1e76050e559790e946b948:capture-fit-view-v1`.

**Recovery inputs.** A fresh clone of the public tag started without `out/`,
explorer snapshots or local review history. The local recovery archive
`temp/iqb-phase-4c/evidence-b39d0486.tar.gz` matched the [recorded checksum](02-content.md#joint-candidate-and-recovery-record).
The restore verified one manifest and 7,393 distinct PNG objects. The tagged
source and reviews can also [reconstruct the same pin](../../harness/generation.md#reproduce-a-release-from-source)
without that archive. The [hosted release job](https://github.com/christian-bick/edugraph-dataset/actions/runs/52584997905/job/162711456452)
did so without a render cache and passed all 7,396 offline reviews.

The [hosted recovery test](https://github.com/christian-bick/edugraph-dataset/actions/runs/52598564176/job/162758216568)
rebuilt the pin from the public tag, exported the pool, archived it on the runner
and restored it into a second empty checkout of the same tag. The restored
manifest matched the original bytes. A full graph rebuild retained every sample,
with zero renders, changed review inputs or live calls. Both offline audits,
both metadata digests, all PNG digests and both index checks passed. The trace
verified all 4,346 target-to-path links. The temporary, read-only workflow
published no artifacts. Its branch was removed after the run.

To repeat the local restore, run `npm ci` in a clean checkout of the tag. Point
`$artifact` at the verified export directory containing `images/` and `manifests/`.
Use the [management command](../../harness/generation.md#existing-workspaces-and-migration)
with the trusted pin, then run the [release checks](../../harness/release.md#prepare-a-pinned-snapshot).

```powershell
$pin = 'b39d0486d0a9db6c227485bc831c41f5dec548080a8a33b435084fb33744bd87'
npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=restore --pin="$pin" --artifact="$artifact"
npm run generate:dataset -- --spec=ccss --rebuild-graph
npm run audit:dataset -- --spec=ccss
npm run audit:dataset -- --spec=kmk
npm run merge:dataset
npm run audit:images -- --spec=union
```

**Evidence.** The restored graph retained 3,046 physical paths, including 651
shared paths. Both strict audits checked the whole pool against 7,394 distinct
review keys. The merge reproduced all 6,028 training and 1,368 validation images,
both ordered metadata files and 7,432 links across 2,560 requested label sets.
There was no cross-split leakage or review churn. The three groups of identical
PNGs within a split and the CCSS Modeling hierarchy warning matched the release.

| Projection | Active IDs | Target-to-path links | Images credited | Images including review-only pairs | Validation paths present / allocated | Backlog tasks |
|---|---:|---:|---:|---:|---:|---:|
| CCSS | 2,652 | 3,268 | 7,364 | 7,364 | 681 / 750 | 1 |
| KMK | 994 | 1,078 | 1,624 | 1,630 | 150 / 173 | 178 |

For six KMK exercise pairs, only one image contributes to coverage. The audit
also checks the companion image in each pair, adding one question and five
solutions to the review set. The shared projections retained 461/467 fully covered CCSS entries
and 14/205 fully covered KMK requirements.

**Machine-readable comparison.** Start at `temp/iqb-consolidation/results.json`
for local evidence and `temp/iqb-consolidation/ci/restore.json` for the hosted test.
Each of `baseline/published/`, `baseline/recovered/`
and `baseline/rollback/` has a `summary.json` and 14 compressed JSON files.
The comparison keys samples by owner and sample key, stores target aliases and
3,707 plans, and preserves selection, binding and public row order. It verifies
each bundle version against the manifest before separating timestamps and
timestamp-derived identifiers. The normalized reference digest is
`b6387f6bcaf4752de107d449b9804ec202c7d7563512d9ed7acb7957bd3b2712`.
All 14 files matched after the initial restore and again after rollback and
regeneration. Preview and Latest reproduced the published coverage data.
All 12 test mutations were detected. See `baseline/README.md` for the local
comparison commands and `rollback/commands.json` for the deployment rehearsal.

**Incremental change.** In the disposable checkout only, renaming the KMK
`KMK.P22.i1.f5x-explain-bundling` ID stem changed two associations on CCSS-owned
paths. All four bound images and every physical record stayed identical. The
first affected run changed the manifest to
`e29d76b5ff7c60a8fe4f04fa405e2db80a35aa7dc7659a64503bf266917c031c`.
The repeat kept that pin. Neither run rendered, changed QA inputs or made live
calls. After the strict audit passed, restoring the tagged source and running
`--action=rollback` with the original pin recovered the exact 58,605,960-byte
manifest. Another graph rebuild required zero renders.

**Deployment rollback.** A local server switched from the joint deployment to
the [last deployment before publication](https://github.com/christian-bick/edugraph-dataset/actions/runs/52576508820/job/162690498882),
then the [documented recovery point](02-content.md#joint-candidate-and-recovery-record)
and back. Both earlier versions served CCSS-only Latest with KMK in Preview.
The `v0.40.0-01` checkout at `7c736069` verified all 7,364 references against its
own 7,362 review keys. Mixing the old coverage with the new index failed before
writing files. Returning to the joint release restored all 11 files byte for byte.
No live deployment changed.

**Remaining readers.** On the shared-only checkout, `npm run check` passed
while skipping the generated split and stored annotation checks. Per-standard
`audit:images` exited 1 after inspecting zero images. Per-standard
`report:coverage` exited 0 after reporting a missing directory and wrote no report.
The union byte audit and coverage report inspected all 7,396 rows. Direct shared
inspections verified the individual projections in the table. Preserve these
cases for [5C](#5c-move-every-consumer-before-deleting-the-old-path) and require
nonzero counts before removing compatibility readers.

## 5B. Consolidate access to snapshots and projections

Start from the [current pool](../../../src/lib/evidence-pool.ts), [manifest](../../../src/lib/evidence-manifest.ts) and [store](../../../src/lib/evidence-store.ts). Trace their callers again at the implementation commit. The paths below describe the Phase 3B starting point.

1. Resolve the active pin once per operation. Pass the same immutable snapshot through planning, audit, projection and output. Verify the expected pin across the host/container boundary and before publishing. Retain the writer lock and atomic pointer update. A concurrent change requires a fresh plan.
2. Expose a physical sample lookup for replay and QA, a consumer projection for coverage and reports, and an eligible projection for release. Reuse the same binding and owner resolution in all three. Keep projected target IDs out of physical replay and cache lookups. Preserve all authored aliases even when a representative retires.
3. Separate graph construction and annotation inspection from the independent store. Replace the `emptyDatasetSnapshot` adapters in [graph planning](../../../src/lib/evidence-graph.ts) and the pool with the narrow input types their readers need. Keep reusable dependency discovery, matching, row checks, serialization and rendering primitives. Trace the imports of [dataset-manifest.ts](../../../src/lib/dataset-manifest.ts) before retiring any supporting code.
4. Centralize behavior for a missing store. Source-only matching and authoring checks can run without generated data. Commands requiring existing evidence must surface a restore instruction for absent, unreadable, corrupt or incompatible pins. Keep first-time creation of a genuinely new pool explicit and separate from recovery. An ordinary generation run must never silently rebuild a published dataset from scratch.

**Checkpoint.** Compare both readers against the same immutable inputs while the compatibility path still exists. Require equal decisions on the shared selection and explain the intentional differences from the old independent draws. Never use the obsolete pilot union as the expected output.

### Phase 5B reader comparison

The comparison used the readers at `v0.40.0-02` (`9caed2fe`) and `82da77fd`
with the same [Phase 5A pin](#phase-5a-recovery-record), source contracts and
committed review records. Both standard entry points retained all 7,396 images,
3,046 physical paths and 651 shared paths. Neither rebuild rendered images,
changed a review input or called a provider.

| Reader | What stayed the same |
| --- | --- |
| [Graph](../../../src/lib/evidence-graph.ts) | The previous empty-store adapter and the source-only builder returned the same 22,511 nodes for 2,560 normalized requests. Binding all samples reproduced the pinned path list exactly. |
| [Annotations](../../../src/lib/label-dependency-inspection.ts) | The existing reader and the narrow row input produced identical reports on 7,364 CCSS and 1,624 KMK rows. Both recorded zero failures. |
| [Replay and QA](../../../src/lib/evidence-manifest.ts) | Physical identities, replay records, original owners and review scopes agreed. The six KMK companion images remain review-only. |
| [Consumer projections](../../../src/lib/evidence-reports.ts) | Both readers reproduced the [5A counts](#phase-5a-recovery-record), all authored aliases, split decisions and coverage. The declared release order excludes isolated consumers. |

**Release comparison.** The offline audit verified 7,396 physical references,
7,394 distinct review keys and 140 historical references. The merge reproduced
every PNG digest at its split-relative path and both ordered metadata files.
Both index checks passed for 7,432 links across 2,560 groups. The same three
within-split image warnings and CCSS Modeling cluster warning remain.

The local receipt is `temp/iqb-consolidation/5b/compare/candidate/checkpoint.json`.
After the 5A timestamp handling, ten of the fourteen partitions matched directly.
The coverage catalog, the two coverage manifests and the export partition carried
the new source commit. Verifying the recorded SHA and the dependent graph digest,
then comparing with common provenance, reproduced the [5A digest](#phase-5a-recovery-record)
in all fourteen partitions. No exercise, annotation or coverage result was normalized.
The reader comparison also exercised five physical, representative and alias
lookups across the three owner namespaces. Its decision digest was
`5e561b7a253bd81e2be86134eee87c9a90aecd4efe3bcf9168f00bf6dfbfc247`.

**Why independent draws differ.** The two old stores held 7,512 samples. All
7,364 CCSS samples and 8 of the 148 KMK pilot samples retained their owner, key,
split, path and PNG digest. The other 140 KMK keys exactly match the historical
review inventory. Adding the 24 newer shared-owner draws to the 7,372 retained
samples yields the published 7,396. KMK receives credit for 1,592 CCSS images,
8 KMK images and 24 shared images. Adding the two standards' credited counts
would count shared work twice.

**Operational boundary.** [Snapshot selection](../../harness/generation.md#selecting-and-recovering-a-snapshot)
distinguishes existing work, explicit reconstruction, verified restore and
first adoption. A single immutable manifest supplies planning, projection and
audit. The renderer must match the host selection. Publication checks the
expected pin under the writer lock. Tests advance the pin before a no-op
finishes, during a mocked review, before a union swap and during a local refresh.
They also check interrupted publication and retry transient directory sharing
violations on Windows.

**Missing-store rehearsal.** With no generated data, KMK source validation
succeeded. Ordinary generation with `--rebuild-graph`, strict dataset audit,
the split report, union merge and shared audit each failed with a restore
command. In a separate clean clone, the explicit `--from-lock` plan reproduced
the full manifest before rendering. An incomplete source export without
`public/icons/` failed the render-input check. Restoring those tracked icons
alone reproduced the committed pin.

The canonical Docker command `npm run generate:dataset -- --spec=ccss --from-lock --concurrency=8`
then ran in the clean clone with no shared store. Its disposable cache contained
only 7,393 verified PNGs. The resulting pointer and manifest SHA-256 both
matched the published pin, with 6,028 training and 1,368 validation samples.
This exercised reconstruction with a warm image cache. The [uncached comparison](02-content.md#clean-and-incremental-generation)
remains the separate proof of rendering from scratch.

The import trace found nine runtime users of
[dataset-manifest.ts](../../../src/lib/dataset-manifest.ts) at `048a25eb`.
They were graph planning, generation, migration, standards validation, the two
generation commands, dataset validation, scope completeness and label architecture.
Split integrity also imported its types. The compatibility exports and
independent stores remain available for the [5C migration](#5c-move-every-consumer-before-deleting-the-old-path).
The full repository check still reported 148 eligible stored KMK samples in
this workspace, because it discovered the old pilot directory. The explicit
shared audit checked all 7,396 physical samples.

**Review scope.** The [policy inventory](../../harness/checks.md#human-approval-for-policy-changes)
against `048a25eb` flagged 15 files. The maintainer explicitly approved each of the
following Phase 5B changes before editing. The golden graph, review criteria,
model settings and release permissions stayed unchanged.

| Approved files | Effect |
| --- | --- |
| `src/lib/cli.ts`, its test and `.github/actions/generate-dataset/action.yml` | Accept explicit clean reconstruction and opt in during the clean CI build. |
| `src/lib/label-dependency-inspection.ts`, its test and `src/lib/dataset-manifest.test.ts` | Accept a generation ID and row reader, and check equivalence against the existing graph and inspection behavior. |
| `src/scripts/validate-dataset.ts` and `src/scripts/report-splits.ts` | Reject stale validation and split output after a concurrent pin change. |
| `docs/commands.md` and the dataset identity, generation, harness changes, release, standards explorer and validation guides under `docs/harness/` | Document the commands, eligibility, snapshot guards and recovery procedure. |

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

### Phase 5C consumer comparison

The release comparison ran at `a4fa386a` on `feat/iqb-adoption` against the
previous checkpoint at `1c75a708`. The subsequent debug-only change
`6ef7ce0c` removed dataset cache access from `test:target` and was checked
separately with the KMK alias below. The comparison uses the [5A release and pin](#phase-5a-recovery-record) and the original review
files. The changes affect pipeline routing and diagnostics. They require no new
renderer, schema, planner epoch or visual judgments.

| Consumer | What the check measures | Result |
| --- | --- | --- |
| [Generation](../../../src/lib/evidence-generation.ts) | Rebuild through each standard. Exercise host and container dispatch, incomplete scopes and deferred validation in tests. | Both rebuilds retained all 7,396 samples on 3,046 physical paths, including 651 shared paths. Zero renders, QA input changes or provider calls. |
| [Repository checks](../../../src/lib/evidence-checks.ts) | Restore with no independent folders and run strict checks. | 6,028 training and 1,368 validation images inspected once. Zero split conflicts. CCSS checked 14,801 selections and 4,212 eligible samples. KMK checked 3,039 selections and 666 eligible samples. |
| [Reports](../../../src/lib/evidence-reports.ts) | Compare exact references, missing allocations, frequencies, image bytes and churn. | 7,364 CCSS references and 1,624 KMK references. The list of allocated paths missing validation samples matches the baseline by identity, with 69 CCSS and 23 KMK paths. No image or seed churn. |
| [Visual QA](../../../src/lib/evidence-validation.ts) | Compare the selected physical reviews with strict offline audit. | KMK also reviews six companion modes for a total of 1,630. Only the 1,624 referenced samples count toward coverage. The complete pin has 7,394 distinct current judgments and 140 historical records. |
| [Source checks](../../../src/lib/standards-validation.ts) | Run standards validation, label architecture and Scope inventory with and without a reusable independent graph. | Changing a target, a generator capability or an ontology specialization separately invalidated the fixture match in both environments. All three commands gave the same results with and without cached matches. |

**Negative checks.** A clean checkout ran source checks. Requiring evidence failed
with restoration instructions. Removing KMK from the restored manifest blocked
even a CCSS-scoped request. In a separate disposable snapshot, adding
`Subtraction` to the resolved Areas of a CCSS-owned question used by KMK
passed the binding and image checks. Strict KMK inspection then reported exactly
one missing Area on that question. Neither experiment touched the source store.

**Reproduction.** Restore the [5A artifact](#phase-5a-recovery-record) with the
matching caches or reconstruct from the committed lock. Run
`npm run check -- --require-evidence`, then the [per-standard and union checks](#5f-acceptance-and-recovery).
Use the earlier commit as the churn reference. Run the following in a checkout
with that pin to compare the original recipe with a nonrepresentative KMK alias.

```bash
npm run test:sample -- --spec=kmk --no-render --no-validate --sample="1.MD.A.2-measure-length~ca3ee308#measurement-length#measure-length-integer#train#question#inst:0"
npm run test:sample -- --spec=kmk --no-render --no-validate --sample="KMK.MSA22.im.h5b-read-length~ca3ee308#measurement-length#measure-length-integer#train#question#inst:0"
```

Both replays produced seed `2082304312`, identical payloads and content fingerprint
`2e2f2e13c38f9bbc`. Running `test:target` with `--raw` on the KMK ID resolved
the same generator and view directly from source, without granting QA credit.

**Release rehearsal.** The isolated checkout used the shared store without any
independent dataset directories. The two consumer reports, three logical
projections, physical replay records and five sample lookups matched both
previous checkpoints. The merge produced 7,396 images totaling 270,218,883
bytes. The three known same-split duplicates remained warnings. Both index
checks passed with 2,560 groups and 7,432 sample links.

The timestamp-normalized digest was
`a78348c733340817c8e404998675d5f38093b6b8c9f400d396e7de95f0274e59`.
Only the coverage catalog, the two coverage partitions and the exports
carried different source provenance. After verifying the candidate commit
and the derived graph digest, comparing with common provenance reproduced
the [5A digest](#phase-5a-recovery-record)
`b6387f6bcaf4752de107d449b9804ec202c7d7563512d9ed7acb7957bd3b2712`
in all fourteen partitions. No PNG, draw, split membership, target association,
public row, QA key or coverage decision was normalized.

**Public commands and Preview.** The image audit and coverage report ran
against each standard and the materialized union with no independent folders.

| Selection | Images | Labels | Label combinations | Same-split warnings |
| --- | ---: | ---: | ---: | ---: |
| CCSS | 7,364 | 722 | 3,572 | 3 |
| KMK | 1,624 | 417 | 765 | 0 |
| Union | 7,396 | 722 | 3,579 | 3 |

Deployment Preview matched Latest after accounting for channel provenance.
The CCSS Modeling cluster warning was unchanged. All ten local coverage files
matched a reconstruction from the public tag. All 7,432 index links matched
the release, and the 3,698 question and 3,698 solution PNGs in local Preview
matched the union byte for byte.

**Checks.** All 13,223 tests passed across the full run and focused
reruns of nine files that hit time limits under load. The affected gate ran
all 1,952 related tests with `VITEST_MAX_WORKERS=2` and the original timeouts.
The 220 focused tests for the changed libraries covered 99.35% of lines and
93.92% of branches. No check configuration changed.

**Compatibility and rollback.** No public command was retired. A project with no
shared inputs can still use the independent readers and writers. The migration
tools and historical owner namespaces remain available. No released artifact,
workflow or cache was changed. To roll back, use `1c75a708` with the same pin
and review files. Leave independent stores intact through the [5E inventory](#5e-retire-migration-code-and-independent-storage).

**Review inventory.** The [policy inventory](../../harness/checks.md#human-approval-for-policy-changes)
against `1c75a708` flagged 29 files. The maintainer explicitly approved the
Phase 5C checks, tests and guides before editing. Review criteria, golden files,
model settings, CI and release permissions stayed unchanged.

| Approved files | Effect |
| --- | --- |
| `src/lib/audit-label-dependencies.ts`, `label-dependency-audit.ts`, `label-dependency-inspection.ts`, `split-integrity-check.ts`, `dataset-image-audit.ts`, `standards-validation.ts` and their six tests | Inspect verified shared evidence and match current sources. |
| `src/scripts/check-all.ts`, `report-splits.ts`, `validate-dataset.ts`, `audit-dataset-images.ts`, `validate-standards-spec.ts`, `audit-label-architecture.ts`, `audit-scope-completeness.ts` | Select the correct inputs and distinguish source-only checks from required evidence. |
| `docs/README.md`, `docs/commands.md` and the checks, dataset identity, generation, harness changes, release, standards explorer, targets and matching, and validation guides under `docs/harness/` | Document selection, diagnostics, publication and recovery. |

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
