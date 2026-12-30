# Phase 5. Infrastructure consolidation

[Adoption plan](README.md) · [Shared evidence rehearsal](02-shared-evidence.md#handoff-to-phase-3c) · [Joint publication](02-content.md#4-publication) · [Complete Content](02-content.md#6-complete-content)

**Status.** Phase 5A verified recovery of the [first joint release](02-content.md#published-release-and-phase-5-handoff) locally and on hosted CI. [Phase 5B](#phase-5b-reader-comparison) verified the new readers against that baseline. [Phase 5C](#phase-5c-consumer-comparison) moved the remaining commands to shared evidence and current source matching. [Phase 5D](#phase-5d-release-comparison) verified identical cold release builds locally and on hosted CI. [Phase 5E](#phase-5e-retirement-record) retired independent storage and migration. [Phase 5F](#phase-5f-acceptance-and-recovery-record) verified the consolidated pipeline and rollback. Resume [Content packages in Phase 6](02-content.md#6-complete-content) before introducing [Processes in Phase 7](03-processes.md#7-independent-processes).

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

- Recheck [generation and the release audit](../../../src/lib/release-preparation.ts), [quality checks](../../../.github/actions/quality-gates/action.yml) and [release workflow](../../../.github/workflows/release.yml) after Phase 4. Remove remaining requirements for one generated folder or one QA cache per consumer.
- Restore one trusted pin per job and verify its integrity before use. Plan once across all eligible modules. Render only genuinely missing work in the canonical environment. Keep live visual QA outside publication. Reject unreviewed output. Verify every consumer's references, merge once, validate the index separately for each eligible spec and publish one consistent catalog.
- Prove that the same source revision, policy inputs and pin produce the same release locally and in CI. A wrong pin, missing artifact or stale cache must stop the job before upload. Preserve access to older CCSS-only releases and the documented [deployment rollback](02-content.md#4c-promote-and-recover).

### Phase 5D release comparison

**Rehearsal scope.** The previous automation at `a6e2ca96` rebuilt the pool once,
then selected and audited it again during merge, index generation and tracing.
[Release preparation](../../harness/release.md#rehearse-a-release) now keeps the
canonical reconstruction and the independent host audit. The host checks both
consumers, merges once and traces the serialized index against the same audited
selection. Each eligible module still has a separate index validation.
The two former composite actions and the shell selection helper were internal
entry points. Standalone audit, merge, index, trace and recovery remain available.

The [hosted rehearsal](https://github.com/christian-bick/edugraph-dataset/actions/runs/52635035588)
checked out the same commit as the clean local clone. The temporary workflow ran
with read-only repository access. It emitted a receipt in its log and was removed
with the rehearsal branch. `v0.40.0-03` was a test label only. No tag, upload,
deployment or live visual review occurred. The published revision remains
[`v0.40.0-02`](02-content.md#published-release-and-phase-5-handoff).

| Input | Value |
| --- | --- |
| Preparation and verification commit | `835e88f9aa47061501b8afb1c2020b229478a825` |
| Commit time for index and Latest | `2026-12-29T23:14:55.000Z` |
| Shared manifest SHA-256 | `b39d0486d0a9db6c227485bc831c41f5dec548080a8a33b435084fb33744bd87` |
| Draw lock SHA-256 | `29af0e95cb2b8c8204b41ad0c080bbebfdccc6e2a031691827d0fccc6d4e79de` |
| Git tree for `cache/vqa-validation` | `62a1e0e88843ea6e4c676fa575eaaf8f582cf5f3` |
| Git tree for `src/validation` | `3f6209c66829d515b273b8a001b986226ae58d41` |

**Reproduction.** Check out the preparation commit above, install the locked
dependencies, leave `out/` absent and run the [two commands](../../harness/release.md#rehearse-a-release)
with the rehearsal revision. Both runs rendered 7,396 images in the pinned
Linux renderer. Neither restored a store or an image cache. The existing
incremental workspace retained the same pin with zero new renders or changed
review inputs when entered through either standard.

| Output | Files | Bytes | SHA-256 |
| --- | ---: | ---: | --- |
| Dataset upload | 7,405 | 276,503,080 | `f08d478af1ca71762fe0435a1fe0f15eefd636d00b398c9e80fe4b7ca7a2560b` |
| GitHub JSON assets | 15 | 14,936,357 | `c59cb7b94db4fa079db81671b0b642dfcd2d02017790c723739e316446dd22d7` |
| All PNGs within the dataset | 7,396 | 270,218,883 | `85d7a51d5b477d3a823a475978fb90788a9f289970a4085afd1afb9a6363ed4f` |
| Training metadata | 1 | 2,167,749 | `2416787bd4c9b7aa64ff5143429c55514832b9c1a8e9445e63343a87c75e5d2e` |
| Validation metadata | 1 | 500,380 | `04f230e0c14c6da9d7acc80c79ca7277ee6bbaa46fff20a016bef4fe917202fa` |

The file groups use the [receipt algorithm](../../../src/lib/release-receipt.ts)
over relative paths, lengths and file digests. Both receipts have SHA-256
`c291f33b18f7a184088ba5cd28160c3cb56bc9a6b229ffcada8b9793fc6cb376`. The comparison
includes the original timestamps, release names, source SHA, bundle paths
and aliases. No normalization was needed between local and hosted output.

The split contained 6,028 training images and 1,368 validation images.
The trace found 7,432 sample links across 2,560 label sets. CCSS credited 7,364 images across 3,033
paths and KMK credited 1,624 across 664 paths. Of the 3,046 physical paths,
651 served both. Every path had training evidence. Validation realized 681 of
750 CCSS allocations and 150 of 173 KMK allocations. The three same-split
image warnings and CCSS Modeling cluster warning matched the baseline.

**Published baseline.** An independent reconstruction of the receipt matched
both payloads. A separate comparison with the older `v0.40.0-02` release
checked the candidate's actual SHA, revision and clock before accounting for
the expected provenance changes. All 14 partitions matched the
[Phase 5A reference](#phase-5a-recovery-record), including sample identities,
splits, PNGs, ordered rows, target associations, QA keys and public coverage.
The normalized digest was
`b6387f6bcaf4752de107d449b9804ec202c7d7563512d9ed7acb7957bd3b2712`.
The physical churn reports found zero changes for both standards.

**Failure checks.** The hosted verifier rejected a missing coverage catalog.
In the local disposable clone the verifier rejected a wrong receipt digest,
a changed active pin and a missing KMK bundle manifest. Restoring the inputs
allowed verification against the original digest. Changing one key in a
separate copy of the KMK `standard-algorithm-add-subtract` review cache
triggered both a missing passing record and a stale key in the offline audit.
The audit stopped before writing a union, index, catalog or receipt. The
original reviews remained unchanged.

**Checks.** The affected gate and the separate full suite each passed
13,269 tests in 1,729 files on Windows. The Linux rehearsal passed all 81
focused tests, including the real symlink case skipped on Windows.
Local coverage for the six changed libraries measured 100% of lines and
98.30% of branches. The build, documentation, source-only and required-evidence
gates passed. The generated checks inspected 7,396 physical samples once and
found no strict annotation failures across 4,212 eligible CCSS samples and
666 eligible KMK samples.

**Publication and recovery.** Subsequent changes configure the pinned upload
client to guard a single commit, register the local commands and update the
release instructions. The rehearsal digest applies to the preparation commit
only. A real release must repeat preparation for its own commit and tag.
The hosted job ran the release commands and focused tests. The full repository
checks ran locally, including the approved permission entries needed to pass
the command inventory.
The publication logic was exercised with a fake client, including an existing
tag, missing branch, failed upload, unchanged commit and mismatched tag.
A failed publication after any remote change requires the
[partial release procedure](../../../.agents/skills/release-dataset/SKILL.md#6-retry-a-failed-release-safely).

Restoring the archived GitHub assets before and after the change produced
identical paths and bytes for all four deployed files from `v0.40.0-01`
(2,547 label sets) and all eleven from `v0.40.0-02` (2,560).
Keep the [previous deployment and matching assets](02-content.md#4c-promote-and-recover)
together. For the pre-consolidation release commands use `a6e2ca96` with
its matching pin and reviews. The independent storage and migration paths
remain for [5E](#5e-retire-migration-code-and-independent-storage).

**Review inventory.** The [policy inventory](../../harness/checks.md#human-approval-for-policy-changes)
and the trusted detector from `a6e2ca96` agreed on ten protected files.
The maintainer approved the CI and preflight changes, then separately approved
the two local command permissions. The temporary read-only workflow and
cleanup received separate approval. No changes were made to model policy,
golden data, production repository permissions or live QA authorization.

| Approved files | Effect |
| --- | --- |
| `.github/workflows/release.yml` and `.github/actions/{generate-dataset,audit-release-dataset,quality-gates,publish-dataset}/action.yml` | Retire the separate generation and audit actions, make the clean quality gate explicit and verify one receipt before each upload. |
| `package.json`, `docs/commands.md`, `docs/harness/release.md` and `.agents/skills/release-dataset/SKILL.md` | Share preparation, verification and joint release instructions between local preflight and CI. |
| `.agents/config.json` | Allow the two local commands `prepare:release` and `verify:release`. |

## 5E. Retire migration code and independent storage

1. Inventory callers in scripts, libraries, tests, workflows, documentation and agent skills. Search for `readDatasetSnapshot`, `beginDatasetStoreTransaction`, `.dataset-store`, `out/dataset-` and branches that accept a missing pool. Classify each hit as operational, historical or still required for QA ownership. Do not remove historical cache paths by name alone.
2. Remove independent writers and runtime fallback branches after all readers pass the clean-store tests. Retire the [migration preview](https://github.com/christian-bick/edugraph-dataset/blob/e20edf9e70a1a37bc7540d694fc2021a36fa41db/src/scripts/report-shared-evidence.ts) and one-time adoption path once every supported environment can restore a published pin. Preserve the last migration-capable Git revision and runbook. Keep the shared planner used by current generation, plus audit, export, restore and rollback in the [management command](../../../src/scripts/shared-evidence.ts).
3. Review [store retention](../../../src/lib/store-retention.ts) separately. Trace reachability from the active pin, retained releases, rollback pins and in-progress writes. A PNG can serve several manifests. Report proposed removals in a dry run, reject unknown references and active writers, and recheck under lock. Test on disposable copies. Keep explorer snapshot retention independent. Removing code does not authorize deleting old datasets or historical reviews.
4. Update the command reference, harness guides, release instructions and troubleshooting paths. Preserve tests of shared behavior and historical compatibility. Remove tests specific to retired writers only after their relevant guarantees have replacement coverage.

### Phase 5E retirement record

The last migration-capable revision is
[`e20edf9e70a1a37bc7540d694fc2021a36fa41db`](https://github.com/christian-bick/edugraph-dataset/tree/e20edf9e70a1a37bc7540d694fc2021a36fa41db).
The [historical runbook](../../harness/generation.md#existing-workspaces-and-migration)
keeps the importer and preview available on that checkout. For published data, use the
[draw lock or a verified export](../../harness/generation.md#selecting-and-recovering-a-snapshot)
with matching code and QA records. A rollback to a different source revision requires
its matching reviews and pin.

**Caller inventory.** The review covered scripts, libraries, tests, workflows, skills
and guides. Searches included `readDatasetSnapshot`, `beginDatasetStoreTransaction`,
`.dataset-store`, `out/dataset-`, missing-pool branches and the management actions.

| Classification | Result |
| --- | --- |
| Operational readers and writers | `44d37558` requires a pin for generation, replay, validation, audits, reports, merge, indexing and local explorer refresh. It retires the adoption action, migration preview and reset flag. Local HTTP requests report unavailable or expired data if the evidence pointer is missing. The existing CI preparation command already reconstructs from the lock. |
| Independent implementation | `6c8d48ce` removes the store, transactions, output shards, execution logs and development observation. `11caf208` removes the obsolete incremental match route and type-file image counter. Current source matching, dependency hashes, validated plan restoration and replay order remain covered. |
| Explicit alternatives | Source checks can operate without generated data. `--from-lock` and restore can initialize an empty store. An explicit historical pin can be audited or exported without an active pointer. Union image and coverage checks read the materialized public files. Released explorer assets remain readable independently of local data. |
| QA ownership and reporting | Keep `cache/vqa-validation/dataset-<owner>/` for current and retired judgments. Keep consumer names in report paths. These strings are never used to discover generated standard directories. No old dataset or QA file was deleted. |
| Historical references | Migration notes link to the archived revision. Tests retain forbidden imports and synthetic old directories to verify that readers cannot fall back. The two updated skills and current guides use shared generation and [retention](../../harness/generation.md#srcscriptsprune-storests). |

**Retention.** A dry run traces the current pin, the release pin and draw references,
explicit rollback and release pins, the newest two manifests and the retention window.
Each protected manifest protects every one of its PNGs. Writers register staging under
the same lock as collection and leave it visible through publication or abort. Applying
a reviewed preview requires the same selection, preview digest and `--offline`. A locked
rescan precedes removal. Unknown entries, active writers, incomplete references or
corrupt objects block cleanup. The explorer can be maintained separately.

A disposable CLI fixture retained five pins and their shared images. It rejected a changed
selection, an active stage and missing maintenance acknowledgement. The approved preview
removed one unretained manifest, one unreachable PNG and one unused explorer blob. A second
preview proposed zero removals. A read-only preview on a disposable restore of the actual
release also proposed zero removals. No cleanup was run on the working stores.

**Comparison.** The tested source tree was `df3576569152d803c31390da489cabadb8980dfa`
at `11caf208`. The disposable checkout initially contained no generated data. Ordinary
generation stopped with recovery instructions. Restoring the [5A export](#phase-5a-recovery-record)
with the matching reviews verified the full pool and created only `out/.shared-evidence/`.
The two full graph rebuilds each returned
`b39d0486d0a9db6c227485bc831c41f5dec548080a8a33b435084fb33744bd87`
unchanged. All 7,396 samples remained in place, including 6,028 training and 1,368
validation rows. The 3,046 physical paths include 651 with multiple consumers. There
were zero renders, QA input changes or live reviews. The three known within-split
PNG warnings remain. This exercise used an archive. The separate [5D cold builds](#phase-5d-release-comparison)
established reconstruction from versioned inputs.

| Selection | Credited training / validation | Training paths | Realized validation paths | Stable identities against `e20edf9e` |
| --- | ---: | ---: | ---: | ---: |
| CCSS | 6,002 / 1,362 | 3,033 / 3,033 | 681 / 750 | 7,364 |
| KMK | 1,324 / 300 | 664 / 664 | 150 / 173 | 1,624 |

KMK credits 1,592 CCSS-owned images, eight KMK-owned images and 24 shared-owner images.
The QA selection includes six additional companion images. Each split report found
zero leaks and zero redundant tasks. Both churn reports found zero changed or added
identities. The explicit management actions remain audit, lock, export, restore and rollback.

**Operational checks.** Both strict audits accepted all 7,396 physical samples. The two
image audits repeated the three known CCSS warnings and zero KMK warnings. The coverage
reports counted 7,364 CCSS and 1,624 KMK rows. Replaying the KMK alias
`KMK.P22.i1.a5v-explain-properties~6464a2ae` resolved to the CCSS owner
`1.OA.B.3-properties~6464a2ae`, attempt 1 and content fingerprint `eed602913a5b612f`
without a render. Neither the committed release inputs nor the review caches changed.

The merged union matched the [restored release](#phase-5a-recovery-record) at
`9caed2fe` byte for byte for every split-relative PNG and both ordered metadata files.
The SHA-256 digests of the training and validation JSONL files were
`2416787bd4c9b7aa64ff5143429c55514832b9c1a8e9445e63343a87c75e5d2e` and
`04f230e0c14c6da9d7acc80c79ca7277ee6bbaa46fff20a016bef4fe917202fa` respectively.

All eight required-evidence checks passed, including 4,212 eligible CCSS and 666 eligible
KMK annotation checks with zero strict failures. The affected gate passed 2,680 related
tests and checked both standards. The focused run passed 402 tests and measured 99.48%
line and 93.93% branch coverage across all 29 changed libraries.
The final `npm run test:all` passed all 1,723 files at normal timeouts with four
workers. It passed 13,115 tests and skipped the existing Windows-incompatible symlink
case. The retention tests exercised a real Windows junction.

**Review inventory.** The [policy inventory](../../harness/checks.md#human-approval-for-policy-changes)
and the detector from `e20edf9e` agreed on 26 protected files. The maintainer approved
the shared-only command, check, test, retention, guide and skill changes. A separate
decision approved projecting the original 39-node fixture onto its 28 generation nodes.
An independent comparison verified all 61 remaining edges, hashes, ordering, graph
metadata and the matching index. The omitted 11 nodes described the old writer and
its downstream artifacts. Shared audit, index and coverage tests exercise those outputs.
CI, permissions, model configuration and review criteria are unchanged.

| Approved files | Effect |
| --- | --- |
| `src/lib/cli.ts` and its test, `src/scripts/{validate-dataset,audit-dataset-images}.ts` | Reject retired generation options and use the shared operational readers. |
| `src/lib/{audit-label-dependencies,dataset-image-audit,label-dependency-inspection,split-integrity-check}.ts` and their tests, `src/lib/label-dependency-audit.ts` | Remove independent storage imports and check physical rows and consumer selections through pinned snapshots. |
| `src/lib/dataset-manifest.test.ts`, `src/lib/fixtures/dataset-manifest.graph.json` | Preserve the complete generation graph comparison after retiring independent artifact construction. |
| `docs/commands.md`, `docs/harness/{checks,dataset-identity,generation,harness-changes,release,standards-explorer,targets-matching,validation}.md`, `.agents/skills/{fix-spec,update-harness}/SKILL.md` | Document recovery, shared consumer impact, retained pins and offline verification. |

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

### Phase 5F acceptance and recovery record

**Scope.** The [5A baseline](#phase-5a-recovery-record) is the published joint release
`v0.40.0-02` at `9caed2fe`. The last retirement commit was `e8819d18`.
The acceptance candidate `22a0f1a703ccc923e0ee2fd0a577b037f2ff8f33` changes the
diagnostic for a divergent binding. It identifies the physical owner and requesting
IDs on the first differing path. The check still rejects the same input before QA.
The regression test removed a stored binding and verified that the active pin stayed
in place.

**Repeat the restore.** Use two clean checkouts of the candidate with `npm ci`
and its committed review tree `62a1e0e88843ea6e4c676fa575eaaf8f582cf5f3`.
In the first, run the [5A restore command](#phase-5a-recovery-record) using
the verified export and pin
`b39d0486d0a9db6c227485bc831c41f5dec548080a8a33b435084fb33744bd87`.
The restore checked and activated 3,046 physical paths, 7,396 images and
140 historical review references. Run these commands on the restored store.

```powershell
npm run generate:dataset -- --spec=ccss
npm run generate:dataset -- --spec=kmk --affected
npm run generate:dataset -- --spec=kmk --generator=arithmetic-property-relations --view=operations-properties-explanation
npm run generate:dataset -- --spec=ccss --training-only
npm run generate:dataset -- --spec=kmk --rebuild-graph
```

All five runs checked and retained every sample, with zero renders, changes to
QA inputs or live calls. Each returned the trusted pin and the on-disk manifest
hashed to that pin. It includes the draw decisions, split assignments, image
digests, associations and QA keys. The draw lock and review tree stayed clean.

**Changes to the selection.** A disposable fixture used the historical CCSS path
`1.OA.D.7-equal-sign~329de526` and two equivalent IDs in a second module. Its
render dependency hash and attempts matched the release lock. The test exercised
source matching, generation plans, sample allocation, annotation checks, replay,
the review cache and strict audits. It used doubles for rendering and the model.
The eight steps gave identical results before and after the diagnostic change.

| Step | Physical images after the step | New images | Mock reviews |
| --- | ---: | ---: | ---: |
| Establish the owner with a question and solution in each split | 4 | 4 | 4 |
| Add the overlapping module without a review cache | 4 | 0 | 0 |
| Reverse its representative and alias | 4 | 0 | 0 |
| Remove the original author from the selection | 4 | 0 | 0 |
| Add one permutation using `arithmetic-property-relations` and `operations-properties-explanation` | 8 | 4 | 4 |
| Repeat generation | 8 | 0 | 0 |
| Edit only the new view checklist | 8 | 0 | 4 |
| Repeat the checklist run | 8 | 0 | 0 |

All 24 alias replays reached the original physical draws. Hiding the owner's reviews
made the strict audit report four missing records. Restoring those records cleared
the failure without copying reviews to the consumer. The checklist edit preserved
all eight PNGs and rows. Only the four affected keys changed. Their old reviews
became historical and the audit rejected stale or missing replacements.

**Failed writes and bad inputs.** A separate four-image fixture exercised the
real store, selection checks, QA routing, split validation and paired publication.
It used synthetic jobs, PNGs and reviews, with a stub for annotation inspection.
All 16 injections failed safely.

| Injection | Observed result |
| --- | --- |
| Corrupt a validation solution, drop a binding, alter the selection receipt or substitute an incompatible consumer plan | The failure identified the image, the owner and consumers or the incompatible KMK request. |
| Add an orphaned verdict or an unused consumer cache, remove a verdict, change a QA key, leave LOW incomplete or fail LOW and HIGH | The strict audit blocked publication in each case. |
| Collide with training only on the solution, interrupt rendering, or interrupt the pin or paired index replacement | The previous pin, metadata, PNGs and index remained usable. |
| Pause a second process before pointer replacement and attempt a competing pin or paired publication | Both attempts lost the writer race. Interrupting the lock holder preserved the original release. |

After each fault was removed the strict audit passed. The pointer, manifest,
four PNGs, two metadata files and index retained the same combined digest after
each rejection and a successful republish.

**Joint rehearsal.** In the second checkout, build and validate Preview first.
Finish writing its workspace before Docker copies the source tree. The first
copy stopped when the checkout root changed during concurrent Preview generation.
The retry started without a store or release outputs. It used the committed draw
lock and a [disposable cache](../../harness/release.md#optional-image-cache) of
7,393 PNGs checked by size, signature and SHA-256. The [5D cold builds](#phase-5d-release-comparison)
exercise reconstruction without those bytes.

The [preparation and verification commands](../../harness/release.md#rehearse-a-release)
used `v0.40.0-03` as a local rehearsal value and the candidate SHA as source.
No tag, upload, deployment or live review occurred. The two checkouts each
reproduced the 58,605,960-byte published manifest and every PNG byte for byte.
There were 7,396 sample identities, 7,394 distinct current review keys and
no independent standard datasets. The independent receipt calculation covered all
7,405 dataset files and 15 GitHub assets and matched `verify:release` at
`343d211ddc9398077f59d4efca309d16b4bd1eb6c91ed98aee4a17257319d4b5`.

| Content | Active IDs | Target-to-path links | Train / validation credited | Validation paths present / allocated | Fully covered | Backlog tasks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| CCSS | 2,652 | 3,268 | 6,002 / 1,362 | 681 / 750 | 461 / 467 | 1 |
| KMK | 994 | 1,078 | 1,324 / 300 | 150 / 173 | 14 / 205 | 178 |

Both strict audits verified all 7,396 physical samples. The KMK review selection
adds six companions to its 1,624 credited images. The image audits reported the
three known within-split CCSS duplicate groups and no KMK warnings. Both split
reports found zero leaks or redundant tasks. The coverage reports matched 5A.
Both churn reports against `e8819d18` showed zero changed images or added identities.

Both index checks passed. The union retained 6,028 training images, 1,368
validation images, 651 shared paths and 7,432 index links across 2,560 label
sets. The ordered metadata files and split-relative PNGs matched the baseline
byte for byte. Preview and Latest reproduced the same hierarchy, dispositions,
package IDs and coverage, including the existing CCSS Modeling warning.
After verifying the actual revision, commit, channel and timestamps, the
comparison accounted for those fields and the hashes derived from them.
All 14 partitions matched the 5A snapshot at
`b6387f6bcaf4752de107d449b9804ec202c7d7563512d9ed7acb7957bd3b2712`.

**Rollback and return.** Use the [release asset restore](../../harness/release.md)
with the captured release metadata, files and peeled SHA for one tag at a time.
The rehearsal used local copies and kept the public deployment active.

- The CCSS-only `v0.40.0-01` checkout at `7c736069` with review tree `4ff4b786`
  verified all 7,364 sample references, 7,362 distinct keys and its original index
  and lens catalog. Regenerating coverage preserved all three files after removing
  timestamps. The candidate restored all four serving files, including the index.
  Substituting the joint index with its valid digest failed before writing a destination.
- The joint `v0.40.0-02` checkout restored the 5A export. The asset restore
  separately reproduced all eleven serving files. The candidate ran `--action=rollback`
  on that store with the same trusted pin. Both commands audited all 7,396 samples
  and preserved the 140 historical entries without rendering or live QA.
  The two releases share all
  7,364 original CCSS split-relative paths and image digests.
- Seven local site states exercised the explorer readers across the two releases
  and back to the staged candidate. A missing catalog returned HTTP 404 on the
  older release, enabling CCSS alone in Latest. The candidate kept both standards
  in Preview. Restoring the candidate reproduced all eleven Latest files,
  ten Preview files and the explorer HTML exactly.

**Checks and policy inventory.** The nine [pool tests](../../../src/lib/evidence-pool.test.ts)
covered 100% of lines and functions, 98.27% of statements and 96.66% of branches
in [the changed library](../../../src/lib/evidence-pool.ts). The affected check
rebuilt its graph from `e8819d18` and passed 124 related tests across 15 files.
The full suite passed 13,116 tests across all 1,723 files. It skipped the existing
Windows-incompatible symlink case. The production build and both strict
label architecture checks passed. All eight repository checks passed with the
restored store. Strict annotation checks covered 4,212 eligible CCSS samples
and 666 KMK samples with zero failures.

The [policy inventory](../../harness/checks.md#human-approval-for-policy-changes)
and the trusted detector from `e8819d18` agreed on four files, with no protected
changes. The diagnostic, regression test and two plan documents change no review
criterion, fixture baseline, agent instruction, permission or CI job.
No new policy decision was required.

## Handoff to Phase 6

The [5E retirement inventory](#phase-5e-retirement-record) records removal of
independent stores, adoption, migration preview and `--reset-graph`. Use the
historical checkout at `e20edf9e` to import an unconverted store. The
[legacy CCSS reader and aliases](../../harness/standards-explorer.md) remain for
pre-catalog releases and older clients. Owner-named review caches retain the
original judgments across standards. Neither compatibility path reads a separate
generated dataset per standard.

If a later change fails, revert that batch and restore its matching source, pin,
draw lock and review tree. Restore site assets from one verified release at a time.
Keep the last working release active until the replacement passes verification.

Resume [Content completion](02-content.md#6-complete-content) with one shared pipeline. Leave new Processes sources, authoring, navigation and statistics to [Phase 7](03-processes.md#7-independent-processes). The eventual dimension selector changes the logical projection only. Neither dimension needs its own physical dataset.
