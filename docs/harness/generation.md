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

Use the [management command](../../src/scripts/shared-evidence.ts) with `--action=adopt` only to create a new pool from complete independent snapshots and committed review caches in a project that has never published a lock or pin. With no selection it loads the release union. An explicit selection can include an isolated preview. Once published, recover the original decisions with a verified archive or `--from-lock`.

```sh
npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=adopt --spec=ccss,kmk
npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=audit
npm run generate:dataset -- --spec=kmk --affected
```

Adoption checks current source graphs, both splits, renderer, labels, bytes and strict QA before switching `out/.shared-evidence/current.json`. It copies canonical image bytes once per digest. Its immutable objects remain independent of old dataset shard pruning. Keep the original datasets and their QA records for recovery. Repeating adoption accepts the same pin only. After new work, use incremental generation.

The [host and container planner](../../src/lib/evidence-generation.ts) resolves the selected spec, active consumers and release modules before any Docker startup. Both entry points recheck the selected pin and all current plans even with `--affected`. Unscoped updates reconcile the shared selection together. A generator or view filter that would leave required sibling draws stale stops before execution. A full rebuild re-evaluates identities while preserving stable draws. There is no shared reset operation. To recover a missing or damaged pin, restore a verified artifact with the [command reference](../commands.md#generation-and-stores).

Only missing physical paths enter the [canonical render pool](../../src/lib/evidence-render.ts). Training-only runs retain already pinned data and defer new validation draws. A later full run resumes those draws. Validation exhaustion is recorded so repeated commands avoid retrying the same impossible allocation. A conflict with retained validation content aborts publication. A changed review context can produce a new pin without changing the pixels. Run explicit validation for changed inputs and the [offline audit](validation.md#shared-samples) before merge.

For operational rollback, export with the recorded pin and use the matching sources and committed caches. Keep this archive separate from a public render cache. `--root` selects a separate store directory for restore, audit, export and rollback. Restore and rollback validate the candidate against the current checkout before changing the pointer. To roll back across source revisions, restore the matching checkout and caches first. Interrupted staging leaves the previous pointer usable. An abandoned writer lock requires checking for active publishers before recovery.

### Selecting and recovering a snapshot

Source-only authoring and matching checks run without a pool. The [store](../../src/lib/evidence-store.ts)
treats either tracked release file or an existing image or manifest directory as evidence of shared use.
Without a valid active pointer, ordinary generation (including `--rebuild-graph`) and shared readers
stop with recovery instructions. Only a project without these markers can use the independent readers.

| Situation | Action |
| --- | --- |
| A verified archive is available | Run `npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=restore --pin=<sha256> --artifact=<directory>` with matching sources and review caches. |
| A historical manifest and its images remain intact | Use `--action=rollback --pin=<sha256>` with the matching checkout. |
| The checkout has only the published source and reviews | Use [full reconstruction](#reproduce-a-release-from-source). It rejects an active pool, scoped generation, `--affected`, `--training-only` and `--reset-graph`. |
| A pointer is unreadable or an immutable object is damaged | Preserve the damaged store and recover into a clean checkout. Verify the pin and run the offline audit before resuming work. |

Each operation resolves the pointer once and reads the digest-verified, immutable manifest.
The host sends the selected pin to Docker. During reconstruction it sends the expected release
pin and the requirement that the pool has no active snapshot. Both processes must agree.
Publication acquires the store writer lock and checks the expected pointer again before a swap.
If another writer has advanced it, rerun the command to plan against the new snapshot.
Explicit archive export and historical audit use the named pin even when another pin is active.

The shared [audit](validation.md#shared-samples) covers the entire migrated pool. The split report projects it onto the selected standard. [Repository checks](checks.md#srcscriptscheck-allts) inspect physical pairs once and validate every consumer binding. Independent stores can remain on disk without affecting these checks. The [release workflow](release.md#prepare-a-pinned-snapshot) reconstructs the pinned pool for CCSS and KMK together.

## `src/scripts/generate-dataset.ts`
The container-internal pipeline orchestrator.
*   **Execution**: The canonical wrapper invokes `npm run generate:dataset:internal`; direct host execution is rejected. The public command is `npm run generate:dataset -- --spec=<spec_module> [--generator=<generator_name>] [--view=<view_id>] [--affected] [--rebuild-graph] [--reset-graph] [--training-only] [--from-lock] [--concurrency=<positive_integer>]`. `--rebuild-graph` and `--reset-graph` are mutually exclusive, full-only, and cannot be combined with `--affected`, module/view filters, or `--training-only`.
*   **Shared generation.** The host and container both call `routeEvidenceGeneration`. The host can complete a no-op or binding update. If rendering is required, the container checks the host pin and runs the same plan. Explicit `--from-lock` follows the [locked recovery path](#shared-evidence). A full run after `--training-only` reserves all linked training work, including links hosted by a different owner. Only outstanding validation allocations require new draws.
*   **Independent generation before adoption.** Loads targets and catalogs, builds the type-compatible module-pair index once, and resolves matched `(target, generator, view)` tuples through `src/lib/matching.ts`. An affected run first consults the persisted file-to-node ownership index. A clean authored-input delta exits before container startup; an existing generator/view source change patches recorded source nodes, finds exact affected pairs through reverse edges, loads only their modules, and reuses persisted successful matches when selected capability hashes are unchanged. The partial publication rebuilds every affected execution subgraph, including validation-only dependents, while scheduling pixels only for render-affected pairs. Capability changes, newly discovered structure, or ambiguous state fall back to the complete linear planner so new matches cannot be missed. That planner matches changed targets through the complete capability index and tests changed compatible generator/view pairs against the indexed targets (`matchTargetsDelta` in `src/lib/matching.ts`). `--rebuild-graph` bypasses all such shortcuts, performs complete indexed matching and graph construction, compares that authoritative graph with the previous graph, and executes only the changed render closure. A locked ontology-provenance change invokes the same behavior automatically. `--reset-graph` alone discards the previous graph and regenerates every pair to establish a new baseline. Validation-only graph changes are published transactionally without starting Chromium. The resulting tuple set is shared by train generation, validation generation, preflight, and manifest construction. Before scoped rendering, the pipeline rejects a scope that omits affected pairs. It then generates one question and one solution sample per tuple with structural seeds and renders them headlessly through the Vite server owned by the same Docker container. The final structured work-counter line exposes catalog, type-index, matching, and source-index work.
*   **Capture bounds**: Playwright screenshots the shared `#view` mount point. Its common stylesheet shrink-wraps ordinary content with `width: fit-content` and caps it at the canonical viewport with `max-width: 100vw`; only views whose outermost element explicitly requests viewport width retain a full-width canvas. See `IMPL-V10` in `docs/implementation-view.md`.
*   **Renderer preflight, page reuse and failure collection.** Before opening an output transaction, the pipeline visits the views matched by the selected scope, verifies a successful document response and the `window.renderView` hook, and rejects page errors or genuine local-resource failures. Up to four preflight workers hand their loaded pages to the run-wide render pool. It allocates one context and page per worker (8 workers by default, configurable with `--concurrency`), keeps same-view work together, and lets idle workers help with the remaining views. Sample generation retains module order and generates train before validation for each module. The pool preserves the network-idle, font/image readiness and settling waits. On a render or `ViewValidationError`, the worker replaces the page and continues with sibling samples. Any failure rolls back the staged transaction. Metadata is written in the existing split and module order after successful rendering.
*   **Render work counters.** The final `[Work counters]` line includes `render.preflight.*` and `render.*` counts for contexts and pages created and navigations attempted. `navigation_ms` sums navigation and document readiness times across workers. `render.sample_ms` sums per-sample browser rendering and capture time, including failed attempts. The sample counters report attempts, successful captures and failed samples separately. Parallel worker timings are cumulative. Rendering paths emit the counters even when preflight or rendering fails.
*   **Splits**: Train samples are generated for every tuple; validation samples for the ~25% of tuples selected by `isValTuple`. Both use the same identity-based seeding with the split as a key component. Audit the result with `report:splits` — a tuple whose content space is too small to yield a draw disjoint from train produces no validation sample, which that report surfaces.
*   **Split dependency direction (invariant)**: **train generation never depends on validation generation; validation always depends on train.** Train is generated first into its own fingerprint index, and the val pass only reads that index. The asymmetry is required, not incidental: train is the primary artifact and must be reproducible on its own, while validation cannot be disjoint from train without being constrained by it. Verify with `npm run generate:dataset -- --spec=<spec_module>` followed by `npm run generate:dataset -- --spec=<spec_module> --training-only` — the train split must come out byte-identical. The practical consequence is that a generator change shifts train content, which can change which validation draws survive dedup; `report:churn` classifies that as an *attempt shift* and it is expected, not a determinism regression.
*   **Dedup**: Task fingerprints per (module, split, view), covering **both modes** — a question never repeats a solution's configured task or vice versa. Validation additionally rejects every mathematical content fingerprint already in train. A collision triggers a deterministic retry on the next attempt; the winning attempt is recorded. If every question attempt collides, the target is associated only with an existing physical sample carrying the same task fingerprint; a train content collision with a different task can exclude a validation draw but cannot represent it. A solution that exhausts its retries falls back to the question's task shown solved. The module scope keeps `--generator=X` reproducing exactly what a full run produces for that module, and costs nothing because no view is rendered by more than one generator.
*   **Metadata**: Each standard image row records its operational identity: `sample_key`, `spec`, `target_id`, optional additional `target_associations`, `generator`, `view`, `mode`, `instance`, `attempt`, `seed`, `content_fingerprint`, `task_fingerprint`, plus `labels`. The association list preserves exact competency provenance when several targets share one physical task. The problem data supplies the content fingerprint; prepared view configuration and the complete plan/replay receipt are retained in operational metadata for exact reproduction. Generators do not author a separate descriptive id or ontology annotations; structural sample identity remains separate from content and task equivalence.
*   **`--training-only` Flag**: If specified, skips validation sample generation, rendering, and metadata writing.
*   **Output.** Shared generation publishes `out/.shared-evidence/current.json` after verification. Independent projects retain their historical `out/dataset-<spec>/current.json` pointer and immutable shards under `out/.dataset-store/`. Only the merge materializes `out/dataset/`.
*   **Transactional output**: Rendering uses a private staging directory. Each changed `(generator, view, split)` unit is admitted under its content hash, a complete immutable generation manifest is written after all shards verify, and publication atomically replaces only the pointer directory. Any planning, preflight, generation, or render failure removes private state and preserves the previous pointer. A dataset without the current pointer format is unsupported and must be replaced by one unfiltered full generation before scoped shard replacement.
*   **Filesystem contention**: Store publication retries `EACCES`, `EPERM` and `EBUSY` renames with bounded backoff (1.5 seconds of total waiting per rename), including Windows-backed mounts inside Linux Docker. It preserves atomic renames and verifies an already-created immutable shard before reuse. Persistent failure still aborts. If the operating system also prevents restoring the old pointer, its backup is retained for recovery; terminal cleanup releases the writer lock even if temporary-file removal fails.
*   **Scoped replacement before adoption.** `--generator=X` replaces that generator's rows in both splits. Adding `--view=Y` narrows the cartesian scope. `--affected` derives exact generator/view execution units from the persisted dependency graph and writes only those shards; a clean plan exits before Chromium, while missing trusted delta state explicitly requires one full baseline. Exact pair selection prevents a changed view of one generator from replacing sibling pair shards. Every explicit scope is accepted only when it contains the complete affected closure and every pair that no longer matches, since an unselected pair keeps its rows; otherwise the diagnostic identifies the first causal path or removed node outside it.
*   **Problem-type membership and source dependencies**: Each view capability hashes its accepted generator problem types. The development observation watches the parsed `ViewTypeMap` and named union membership in `src/types/problems.ts`. A membership edit triggers current catalog matching, which can add or remove compatible pairs. Matching and rendering omit explicitly erased imports and eligible runtime-inert TypeScript files from their source closures. The observation watches excluded files reached through ordinary imports so it can replan if they gain runtime code. Imports that can observe a module at runtime retain their source dependencies. The label dependency audits retain the full source closure for source inspection.
*   **Independent type-file invalidation counter.** `dataset.images_affected_only_by_type_files` in `[Work counters]` counts existing image nodes reached exclusively from the seven source paths in [D1](../plan/half-time-review/05-delta-generation.md#d1--an-edit-to-a-type-file-re-renders-everything). The planner checks both graphs for other causes and treats a changed match plan's contents as an independent cause. Clean no-ops report zero. Runs without a comparable pre-render plan omit the counter. The new view capability identities allow real membership changes to propagate directly from each affected capability.

## `src/scripts/generate-dataset-container.ts`
The only public dataset-generation entry point.
*   **Execution**: `npm run generate:dataset -- --spec=<spec_module> [--generator=<generator_name>] [--view=<view_id>] [--affected] [--rebuild-graph] [--reset-graph] [--training-only] [--concurrency=<positive_integer>]`.
*   **Function**: Runs the internal generator and its own Vite server in the immutable Playwright Linux/AMD64 image declared by `src/lib/render-environment.ts`. The renderer binds only inside the container on dedicated port `4173` with `strictPort`; no host server or host port participates. The repository is mounted and copied into the container filesystem before startup so Windows bind-mount latency does not slow module discovery; only transactional `out/` writes flow back to the host. The npm download cache is mounted, while Linux `node_modules` lives in a separate Docker volume keyed by the package lock and renderer digest. A warm run therefore skips `npm ci`; changing either input creates a fresh dependency volume automatically.
*   **Source copy**: The container skips host `coverage/` reports and temporary coverage files so concurrent tests can write them without interrupting generation.
*   **Workflow boundary**: Full, scoped, development, VQA, CI, and release generation all use this wrapper. Host Vite remains available only for interactive view replay and the standards explorer; it is never a dataset-generation prerequisite.
*   **Assets and settings**: Inter and Roboto Mono are pinned local package assets. Browser locale, timezone, viewport, scale, media preferences, Playwright version, platform, and image digest are explicit. No host font or remote font request participates in canonical pixels.

## `src/scripts/merge-dataset.ts`
*   **Execution**: `npm run merge:dataset`
The [release selection](../../src/lib/evidence-release.ts) projects all eligible standards from one audited manifest. Each selected physical row appears once. Its mode-specific bindings determine which targets it can support. Applying a second deduplication pass on question fingerprints could discard a distinct solution. The shared merge therefore preserves the verified selection, checks both modes against their image digests and compact metadata, and swaps the staged union under the writer lock. A failed swap restores the previous directory. Public rows contain only `file_name`, `labels` and `solution`. The independent merge remains available for projects without shared inputs.

## `src/scripts/prune-stores.ts`

Preview reachability-based cleanup of immutable dataset generations/shards and local explorer
blobs. The default is read-only and creates no files. Previews verify every historical manifest
and each bundled execution log, including retirement candidates, so large stores can take several minutes.
A missing or damaged execution log is listed rather than fatal, because only the manifest governs reachability:

```bash
npm run prune:stores -- --spec=ccss --explorer
npm run prune:stores -- --spec=ccss --explorer --json
```

Use `--spec=<module>` for one standard's store, `--explorer` for the shared preview blob pool,
or both. The collector retains the current generation, the newest two generations, everything
within `--retain-days=30`, and each repeatable `--keep-generation=<id>` pin. Every shard referenced
by a retained generation is protected, as are recent orphan shards. Explorer snapshot-directory
pruning already retains the newest two snapshots; this command preserves blobs referenced by
every existing snapshot and considers only old unreferenced blobs. Reported byte sizes are
logical sizes; hard links can reduce the physical space recovered.

Review the candidate paths with `--json`. To apply a preview, repeat the same selection, retention
window and pins, adding its exact identifier and an explicit maintenance acknowledgement:

```bash
npm run prune:stores -- --spec=ccss --explorer --apply=<preview-id> --offline
```

Stop readers or pin the generations they are using before applying. Writer locks coordinate
cleanup with dataset/explorer publication, but cannot discover long-running readers of an old
snapshot. Under those locks, cleanup recomputes the plan and refuses a changed preview. Unknown
entries, corrupt manifests, missing references and symbolic links stop cleanup before deletion.
Old generation manifests are removed before their unreferenced shards so interrupted cleanup
can be previewed again safely. Stale locks require inspection of the owning process; the command
does not guess that a lock can be removed.
