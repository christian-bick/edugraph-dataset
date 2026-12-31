# Datasets, the dependency graph and sample identity

How the shared store organizes physical work, how the generation graph captures inputs
and which values make up a sample's identity. Load this before changing generation,
the manifest, the dependency planner, the merge, seeding or fingerprints.

## Specs and the Union Dataset

A **spec module** (`src/spec/<module>/`) contains one education standard's competency targets. Overlapping standards can reference the same physical draws.

Target files export supported competency builders through `spec`. Reviewed targets awaiting
module implementation stay in `implementationTodos`; targets awaiting ontology support stay in
`ontologyTodos`. These backlogs remain visible in coverage without entering generation. Export
contracts and target lifecycle rules live in [target-spec.md](../target-spec.md).

`DatasetPermutationBuilder.applyUpperRangeVariants` provides opt-in, reviewed upper-range
expansion before target IDs are assigned. It emits ordinary target permutations through the
existing builder pipeline; loading, matching and generator configuration receive no new target
format. The [range history](../history/010-canonical-numeric-ranges.md#important-decisions) explains
the coordinated adoption by generators and consumers.

*   **One active snapshot.** `out/.shared-evidence/current.json` selects a SHA-256 verified manifest in `manifests/`. It records the paths, physical samples, split allocations, bindings, image digests, QA keys and historical references. Several manifests can reference one PNG under `images/`. Keep matching source and owner caches with any [operational export](generation.md#existing-workspaces-and-migration).
*   **Rebuild the source graph on every plan.** [Current matching](../../src/lib/evidence-catalog.ts) evaluates representatives against compatible pairs. [Render dependencies](../../src/lib/evidence-graph.ts) follow the physical match and its pair's inputs. The planner excludes sibling match edges from the render hash. Adding another consumer can change a binding without changing a pixel. An incomplete scoped update fails before rendering.
*   **Source identity follows Git line endings.** The [source index](../../src/lib/content-identity.ts)
    converts CRLF to LF before computing the digest and byte count for code, JSON, styles,
    HTML and SVG. This keeps matching, render plans and coverage observations consistent
    across checkouts, including files with mixed endings. A lone carriage return or a missing
    final newline still changes the identity. Read statistics count physical bytes. Image,
    review instruction and release artifact checksums cover the original bytes.
*   **The golden snapshot pins the generation graph.** `src/lib/dataset-manifest.test.ts` compares the complete fixture graph with [the tracked snapshot](../../src/lib/fixtures/dataset-manifest.graph.json). It covers source dependencies, matching, generation and ontology inputs. Separate tests check the physical samples, QA, index and coverage projections. An incorrect dependency can cause stale image reuse. Explain any changed lines by their cause.
    *   **An `edugraph-ts` content change** can affect the relevant ontology nodes and closures.
    *   **`GENERATION_PIPELINE_VERSION`** in `dataset-manifest.ts`: the `pair:` hashes.
    *   **`MATCHING_POLICY_EPOCH`** in `matching.ts`: the `matching-policy:` node, the `match:` nodes, and each plan's `inputHash` in `matching_index`.
    *   **`DEPENDENCY_PLANNER_EPOCH` or `DEPENDENCY_GRAPH_SCHEMA_VERSION`** in `dependency-planner.ts`: the `planner_epoch` or `schema_version` field, plus the node shape that a schema change introduces.
    *   **A deliberate graph change**, such as removing files from a closure: exactly the nodes and edges that the change names.

    When the snapshot fails, name the cause of each changed line. Obtain approval for a golden change before running `npx vitest --run src/lib/dataset-manifest.test.ts -u` and name the cause in the commit message. Fix unexplained differences in the builder. `check:affected` never writes snapshots.
*   **Version machinery changes explicitly.** A full graph rebuild detects changed graph inputs. It cannot infer changes in untracked rendering configuration, sampling or metadata logic. Use the [harness change guide](harness-changes.md) to choose the appropriate identity bump.
*   **Ontology dependencies.** The installed `edugraph-ts` package supplies the semantics. Targets, generators and views use the relevant label closures. Only `specializes` justifies capability substitution. `partOf` provides structural provenance. QA also uses definitions and comments, so a change to the wording can invalidate a review while the PNG stays valid. See the [ontology adoption history](../history/011-arithmetic-and-formal-boundaries.md).
*   **The union dataset** at `out/dataset/` is derived by `npm run merge:dataset` from the eligible consumers of one verified pin.
*   **Union membership follows module metadata.** A module can declare `isolated = true` in `_module.ts` to exclude its samples from the union. Files prefixed with `_` describe the module rather than contributing targets, so target loaders skip them.
*   **Consumer order** is ascending `unionOrder` (default 100) with ties broken by name. Eligible consumers precede isolated ones. A change to this order cannot transfer physical ownership.

Target IDs are unique within a spec module. The shared store identifies a physical sample by
its original owner and sample key. A consumer resolves its own ID through the selected binding.
The shared merge and asset index use the same [verified projection](../../src/lib/evidence-release.ts).
They preserve both modes and deduplicate by physical reference without repeating the older
question-based selection.

**Shared snapshots.** [Ownership](../../src/lib/evidence-graph.ts) is keyed by the full normalized requested set, generator and view. A migrated path keeps its original target ID, sample keys, attempts, split and replay. A new path uses the SHA-256 identity of the normalized request in a standard-independent namespace. The render identity includes the specific physical match plus the generation pair's renderer, implementation, capability and ontology dependencies. Sibling match edges, consumer aliases and QA context are separate. [Bindings](../../src/lib/evidence-manifest.ts) record actual per-mode selection receipts under each consumer plan. They preserve aliases and single-mode links without assigning source competency equivalence. Isolated work stays out of the default release. A preview can reuse eligible owners.

The [selection functions](../../src/lib/evidence-manifest.ts) resolve each binding by its
index in the immutable manifest. Replay and QA use the physical row and its original key.
Consumer rows project the current representative and associations, retain a lookup for
every authored alias and omit the owner's review key. The release projection restricts
those same bindings to the eligible catalog. A local preview may include isolated consumers.
The [source graph](../../src/lib/dataset-manifest.ts) uses the matching inputs directly.
The [draw lock](generation.md#reproduce-a-release-from-source) preserves the decisions necessary
to reconstruct the pool from a clean checkout.

## Sample Identity & Determinism
Within its physical owner namespace, every sample has a **structural identity**: the tuple `(physicalTargetId, generatorId, viewId, split, mode, instanceIdx)`, canonicalized as a *sample key* (`<target-id>~<label-hash>#<generator-id>#<view-id>#train#solution#inst:0`). Everything entropy-related is a pure function of this identity, implemented in `src/lib/generation.ts`:

*   **Generation seed**: `computeSampleSeed(sampleKey, attempt)`. The `attempt` counter is a retry salt — when a generator returns `null` or produces a duplicate task (or validation-leaking content), the pipeline retries with the next attempt, which deterministically yields a different draw. The *winning* attempt is recorded in metadata and the VQA cache, so any sample can be replayed in isolation.
*   **Render seed**: passed to the browser as `payload.seed`. The orchestrator resolves view config once under the admitted selection and records the resulting PRNG continuation. `withConfig` restores that continuation and consumes the prepared config.
*   **Filenames**: `computeSampleFilename(identity)` — stable and unique by construction, so filenames never shift when unrelated samples change.
*   **Content fingerprint**: `computeContentFingerprint(problem.data)` — an identity independent of object-key order for the mathematical payload, used to prevent train/validation leakage. Arrays retain their order unless the owning payload contract explicitly defines an equivalence projection. `MeasurementLinePlotFractionProblem` treats its five indistinguishable beaker observations as a multiset: identity sorts a copy of `observationNumerators`, retaining multiplicities, denominator and the complete arithmetic relation. Native payload order, shuffling and entropy consumption remain unchanged.
*   **Task fingerprint**: `computeTaskFingerprint(problem.data, resolvedViewConfig)` — the same mathematical identity projection plus object-key-order-independent resolved configuration for what the selected view actually asks. It governs same-split reuse and target associations, so equal generator data with different view parameters remains distinct. The browser consumes exactly that prepared configuration. A retained sample can represent another target only when its actual selection is admitted by that target's plan; deduplication does not merge capabilities from different draws.
*   **Image byte audit**: `src/lib/dataset-image-audit.ts` groups SHA-256 digests of actual PNG files across every generator, view, mode, and split. This catches payloads with different task fingerprints that nevertheless render identically. Conflicting normalized label sets, conflicting question/solution flags, and train/validation overlap are errors; redundant copies with identical annotations within one split are warnings. It reports the hash, paths, and annotations without deleting images or merging labels. Strict dataset audit verifies stored image digests and sizes in the same file-read pass; union merge audits the materialized public rows and files before reporting success.
*   **Val split membership**: `isValTuple(target.id, generatorId, viewId, ratio)` — a pure function of the matched tuple, so val membership survives unrelated reorderings. Allocation is per tuple, not per target: targets differ by an order of magnitude in how many tuples they match, so target-level allocation produced a split far below the requested ratio and left most views with no validation samples at all.

The consequence: a code change only invalidates the samples whose identity inputs it actually touches. Sample identity remains pipeline metadata and is not part of the generator payload.

The [payload identity registry](../../src/types/problem-identity.ts) records each family's
problem type, payload kind, projection and version. Fingerprinting selects the projection by
the root payload kind. The manifest looks up its version by the generator's declared problem
type and includes it in the generation-pair node's input hash.
After changing identity semantics, increment that family's identity version and regenerate with
`--rebuild-graph` so authoritative graph construction detects the changed pair. A graph rebuild
alone cannot detect unversioned changes to shared fingerprint machinery. Use
`npm run generate:dataset -- --spec=ccss --rebuild-graph` without generator/view filters:
this reconstructs the full graph, while the scoped version invalidates only the affected family's
execution pairs. Recheck deterministic replay, train/validation separation and the image-byte
audit before accepting the replacement artifacts.

Each screenshot starts from the nominal fixed-width viewport and zero scroll. When a view is
taller than that viewport, capture grows only the viewport height to contain the complete card
before taking the transparent element screenshot. The capture policy is versioned in the canonical
renderer identity, so a policy change invalidates render reuse explicitly.

Operational rows retain `generation_plan_hash`, the full `generation_plan`, `generation_replay`
(actual origin sample key, attempt, seed, and selected assignment), and `prepared_view`. When a
solution reuses its question's draw, its artifact key remains the solution key and its replay
origin remains the question key. `test:sample` uses stored provenance by default; missing, corrupt,
or stale recipes fail clearly. `--attempt=<n>` explicitly requests a fresh current-plan draw.
VQA records carry the same recipe. The public merged metadata stays compact.
