# Generation and dataset stores

The dataset generation commands, the union merge and the cleanup of immutable stores. Load
this before changing or debugging `generate:dataset`, `merge:dataset` or `prune:stores`.
The concepts they rely on are in [dataset-identity.md](dataset-identity.md).

## Shared evidence

### Reproduce a release from source

Use a clean checkout of the recorded revision with Node.js 24 and Docker. Run `npm ci`, then
explicitly request a full reconstruction with `--from-lock`. No previous shared store, review service or PNG archive is
needed. For a cold comparison leave `out/` absent.

```sh
npm run generate:dataset -- --spec=ccss --from-lock --concurrency=8
npm run audit:dataset -- --spec=ccss
npm run merge:dataset
```

The [clean generation command](../../src/lib/evidence-rebuild.ts) requires no active pointer and reads the tracked
[draw lock](../../data/release/draw-lock.json). Each path records its physical owner, original
target identity, render inputs and whether validation was attempted. Each draw records its
path index, split, mode, successful attempt, fallback origin, linked paths and expected image
digest. An exhausted validation allocation can have no corresponding draw. The lock also
preserves the migration source IDs and retired review references needed for audit.

The [replay code](../../src/lib/evidence-draws.ts) reconstructs plans, seeds, problems,
view configurations, annotations, fingerprints and links using the checked-out modules.
It recomputes active QA keys separately and verifies the reconstructed manifest against the
[committed pin](../../data/release/shared-evidence.sha256) before rendering. Generation verifies
the bytes of every image and inspects split integrity before activating the pool. The offline
audit checks the committed reviews. Several physical samples can share one passing QA key.

The [optional cache](release.md#optional-image-cache) may supply individual regular files at
`out/.render-cache/images/<sha256>.png`. Missing or incorrect bytes trigger rendering. The
cache cannot supply metadata, substitute a different exercise or select a split.

### Update the lock after a change

Start from a complete pool at the preceding revision. Change the spec or implementation,
run shared generation, validate changed QA inputs and audit the result. A normal incremental
run preserves valid draws. The following command audits the named pin again and writes the
two candidate files into a new directory without replacing the checked-in files.

```sh
pin=$(node -p "require('./out/.shared-evidence/current.json').id")
npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts \
  --action=lock --pin="$pin" --artifact=temp/release-candidate/lock
```

Review and commit both files under `data/release/` with the source and matching review cache.
Compare the committed candidate from scratch with the incremental result before publication.
For each build, verify the full manifest digest, compare each image at its split-relative path
and both ordered `metadata.jsonl` files, then check both standards against the merged index.
Changing the lock alone cannot make a missing review or changed image pass these checks.

### Existing workspaces and migration

Use the active pool with the [management command](../../src/scripts/shared-evidence.ts).
A checkout with only old per-standard folders needs [recovery](#selecting-and-recovering-a-snapshot).

```sh
npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=audit
npm run generate:dataset -- --spec=kmk --affected
```

**Historical recovery only.** The last revision that can import independent stores is
[`e20edf9e`](https://github.com/christian-bick/edugraph-dataset/tree/e20edf9e70a1a37bc7540d694fc2021a36fa41db).
For an unpublished archive that genuinely needs migration, check out that revision in a
separate directory, install with `npm ci` and work on **copies** of the complete matching
stores, pointers and owner caches. Follow its [original runbook](https://github.com/christian-bick/edugraph-dataset/blob/e20edf9e70a1a37bc7540d694fc2021a36fa41db/docs/harness/generation.md#existing-workspaces-and-migration)
and [preview procedure](https://github.com/christian-bick/edugraph-dataset/blob/e20edf9e70a1a37bc7540d694fc2021a36fa41db/docs/plan/iqb/02-shared-evidence.md).
On that checkout only, inspect `report-shared-evidence.ts`, then use the management command
with `--action=adopt --spec=ccss,kmk`. Audit and export the resulting pin. Restore the export
only against compatible source and reviews. Stop on a mismatch and keep the original archive.
Published checkouts can rebuild directly from the draw lock.

The [host and container planner](../../src/lib/evidence-generation.ts) resolves the selected spec, active consumers and release modules before any Docker startup. Both entry points recheck the selected pin and all current plans even with `--affected`. Unscoped updates reconcile the shared selection together. A generator or view filter that would leave required sibling draws stale stops before execution. A full rebuild re-evaluates identities while preserving stable draws. There is no shared reset operation. To recover a missing or damaged pin, restore a verified artifact with the [command reference](../commands.md#generation-and-stores).

Only missing physical paths enter the [canonical render pool](../../src/lib/evidence-render.ts). Training-only runs retain already pinned data and defer new validation draws. A later full run resumes those draws. Validation exhaustion is recorded so repeated commands avoid retrying the same impossible allocation. A conflict with retained validation content aborts publication. A changed review context can produce a new pin without changing the pixels. Run explicit validation for changed inputs and the [offline audit](validation.md#shared-samples) before merge.

For operational rollback, export with the recorded pin and use the matching sources and committed caches. Keep this archive separate from a public render cache. `--root` selects a separate store directory for restore, audit, export and rollback. Restore and rollback validate the candidate against the current checkout before changing the pointer. To roll back across source revisions, restore the matching checkout and caches first. Interrupted staging leaves the previous pointer usable. An abandoned writer lock requires checking for active publishers before recovery.

### Selecting and recovering a snapshot

Source-only authoring and matching checks run without a pool. Ordinary generation
(including `--rebuild-graph`) and operational readers require a valid [active pointer](../../src/lib/evidence-store.ts).
A missing pointer stops them with recovery instructions, even if an old dataset folder exists.

| Situation | Action |
| --- | --- |
| A verified archive is available | Run `npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=restore --pin=<sha256> --artifact=<directory>` with matching sources and review caches. |
| A historical manifest and its images remain intact | Use `--action=rollback --pin=<sha256>` with the matching checkout. |
| The checkout has only the published source and reviews | Use [full reconstruction](#reproduce-a-release-from-source). It rejects an active pool, scoped generation, `--affected` and `--training-only`. |
| A pointer is unreadable or an immutable object is damaged | Preserve the damaged store and recover into a clean checkout. Verify the pin and run the offline audit before resuming work. |

Each operation resolves the pointer once and reads the digest-verified, immutable manifest.
The host sends the selected pin to Docker. During reconstruction it sends the expected release
pin and the requirement that the pool has no active snapshot. Both processes must agree.
Publication acquires the store writer lock and checks the expected pointer again before a swap.
If another writer has advanced it, rerun the command to plan against the new snapshot.
Explicit archive export and historical audit use the named pin even when another pin is active.

The shared [audit](validation.md#shared-samples) covers the entire pool. The split report projects it onto the selected standard. [Repository checks](checks.md#srcscriptscheck-allts) inspect physical pairs once and validate every consumer binding. Independent stores can remain on disk without affecting these checks. The [release workflow](release.md#prepare-a-pinned-snapshot) reconstructs the pinned pool for CCSS and KMK together.

## `src/scripts/generate-dataset.ts`
The container-internal pipeline orchestrator.
*   **Execution.** The canonical wrapper invokes `npm run generate:dataset:internal` with the host pin. Direct host execution is rejected.
*   **Shared generation.** The host and container both call `routeEvidenceGeneration`. The host can complete a no-op or binding update. If rendering is required, the container checks the host pin and runs the same plan. Explicit `--from-lock` follows the [locked recovery path](#shared-evidence). A full run after `--training-only` reserves all linked training work, including links hosted by a different owner. Only outstanding validation allocations require new draws.
*   **Capture bounds**: Playwright screenshots the shared `#view` mount point. Its common stylesheet shrink-wraps ordinary content with `width: fit-content` and caps it at the canonical viewport with `max-width: 100vw`; only views whose outermost element explicitly requests viewport width retain a full-width canvas. See `IMPL-V10` in `docs/implementation-view.md`.
*   **Renderer checks.** The [render pool](../../src/lib/evidence-render.ts) preflights the required views, reuses browser pages and stages samples in draw order. Only unverified images need a browser. The default is eight workers. A failed or incomplete render leaves the previous pin active.
*   **Render work counters.** The final `[Work counters]` line includes `render.preflight.*` and `render.*` counts for contexts and pages created and navigations attempted. `navigation_ms` sums navigation and document readiness times across workers. `render.sample_ms` sums per-sample browser rendering and capture time, including failed attempts. The sample counters report attempts, successful captures and failed samples separately. Parallel worker timings are cumulative. Rendering paths emit the counters even when preflight or rendering fails.
*   **Splits**: Train samples are generated for every tuple; validation samples for the ~25% of tuples selected by `isValTuple`. Both use the same identity-based seeding with the split as a key component. Audit the result with `report:splits` — a tuple whose content space is too small to yield a draw disjoint from train produces no validation sample, which that report surfaces.
*   **Split dependency direction (invariant)**: **train generation never depends on validation generation; validation always depends on train.** Train is generated first into its own fingerprint index, and the val pass only reads that index. The asymmetry is required, not incidental: train is the primary artifact and must be reproducible on its own, while validation cannot be disjoint from train without being constrained by it. Verify with `npm run generate:dataset -- --spec=<spec_module>` followed by `npm run generate:dataset -- --spec=<spec_module> --training-only` — the train split must come out byte-identical. The practical consequence is that a generator change shifts train content, which can change which validation draws survive dedup; `report:churn` classifies that as an *attempt shift* and it is expected, not a determinism regression.
*   **Dedup**: Task fingerprints per split and view, covering **both modes** — a question never repeats a solution's configured task or vice versa. Validation additionally rejects every mathematical content fingerprint already in train. A collision triggers a deterministic retry on the next attempt; the winning attempt is recorded. If every question attempt collides, the target is associated only with an existing physical sample carrying the same task fingerprint; a train content collision with a different task can exclude a validation draw but cannot represent it. A solution that exhausts its retries falls back to the question's task shown solved.
*   **Metadata**: Each physical row records its operational identity: `sample_key`, `spec`, `target_id`, optional additional `target_associations`, `generator`, `view`, `mode`, `instance`, `attempt`, `seed`, `content_fingerprint`, `task_fingerprint`, plus `labels`. The association list preserves exact competency provenance when several targets share one physical task. The problem data supplies the content fingerprint; prepared view configuration and the complete plan/replay receipt are retained in operational metadata for exact reproduction. Generators do not author a separate descriptive id or ontology annotations; structural sample identity remains separate from content and task equivalence.
*   **Publication.** Writers register a private stage under the shared writer lock before placing images in the store. Publication verifies the candidate and compares the active pin again under lock. A failed comparison leaves the previous selection usable. Complete a training-only run before validation or release.
*   **Source dependencies.** Each view capability hashes its accepted problem types. Current matching observes edits to `ViewTypeMap` and union membership. Matching and rendering omit explicitly erased imports and eligible runtime-inert TypeScript files. The label dependency audits retain the full source closure for source inspection.

## `src/scripts/generate-dataset-container.ts`
The only public dataset-generation entry point.
*   **Execution**: `npm run generate:dataset -- --spec=<spec_module> [--generator=<generator_name>] [--view=<view_id>] [--affected] [--rebuild-graph] [--from-lock] [--training-only] [--concurrency=<positive_integer>]`. Use `--rebuild-graph` for a full reconciliation without filters, `--affected` or `--training-only`. Use `--from-lock` only for [clean reconstruction](#reproduce-a-release-from-source).
*   **Function**: Runs the internal generator and its own Vite server in the immutable Playwright Linux/AMD64 image declared by `src/lib/render-environment.ts`. The renderer binds only inside the container on dedicated port `4173` with `strictPort`; no host server or host port participates. The repository is mounted and copied into the container filesystem before startup so Windows bind-mount latency does not slow module discovery; only transactional `out/` writes flow back to the host. The npm download cache is mounted, while Linux `node_modules` lives in a separate Docker volume keyed by the package lock and renderer digest. A warm run therefore skips `npm ci`; changing either input creates a fresh dependency volume automatically.
*   **Source copy**: The container skips host `coverage/` reports and temporary coverage files so concurrent tests can write them without interrupting generation.
*   **Workflow boundary**: Full, scoped, development, VQA, CI, and release generation all use this wrapper. Host Vite remains available only for interactive view replay and the standards explorer; it is never a dataset-generation prerequisite.
*   **Assets and settings**: Inter and Roboto Mono are pinned local package assets. Browser locale, timezone, viewport, scale, media preferences, Playwright version, platform, and image digest are explicit. No host font or remote font request participates in canonical pixels.

## `src/scripts/merge-dataset.ts`
*   **Execution**: `npm run merge:dataset`
The [release selection](../../src/lib/evidence-release.ts) projects all eligible standards from one audited manifest. Each selected physical row appears once. Its mode-specific bindings determine which targets it can support. Applying a second deduplication pass on question fingerprints could discard a distinct solution. The shared merge therefore preserves the verified selection, checks both modes against their image digests and compact metadata, and swaps the staged union under the writer lock. A failed swap restores the previous directory. Public rows contain only `file_name`, `labels` and `solution`.

## `src/scripts/prune-stores.ts`

Preview cleanup of the shared evidence store, local explorer blobs, or both. The default is
read-only. Use the same retention window and pins in the preview and apply commands.

```bash
npm run prune:stores -- --shared --keep-pin=<rollback-sha256> --retain-days=30 --json
npm run prune:stores -- --explorer --json
```

* `--shared` keeps the active snapshot, the release pin in this checkout, the two newest
  manifests and all manifests within the retention window (default 30 days). Supply
  `--keep-pin=<sha256>` for **each** additional retained release or rollback snapshot.
  The command cannot discover other checkouts or external readers. It protects every PNG
  reachable from any retained manifest and recent unreferenced PNGs.
* `--explorer` keeps the blobs referenced by every existing local snapshot and recent
  unreferenced blobs. It works without a shared store. Select both flags for a joint preview.
* Inspect every proposed path and byte count in `--json`. Keep verified exports of necessary
  snapshots. Neither selection cleans up historical per-standard datasets, QA caches or
  the optional release render cache.

After approval, stop readers and writers, then repeat the exact preview arguments with
`--apply=<preview-id> --offline`. The command acquires the relevant writer locks and recomputes
the plan before deletion. A changed preview, active stage, unknown reference, missing pin,
corrupt artifact or symbolic link blocks cleanup. Investigate abandoned stages and locks
before recovery. Shared manifests are removed before their unreferenced PNGs so an interrupted
cleanup can be previewed again safely.
