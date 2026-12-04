# EduGraph Content: Technical Documentation

This document describes the shared architecture, pipeline orchestration, and development workflows of the EduGraph Content ML Dataset Generator. Content-specific contracts and implementation details belong with their modules; authoring rules belong in the reference library.

> **Authoring rules live in [`docs/`](docs/README.md)** — the reference library covering generator/view specifications and implementations, the visual checklist contract for views, and competency target specs. This document covers architecture, scripts and workflows, and links into that library rather than restating it.

## 1. Architecture Overview

### Label-Driven Generation
The core philosophy of this system is **Label-Driven Generation**. Configured pedagogical labels derived from the EduGraph ontology constrain the mathematical properties and cognitive task represented by each artifact. The system receives these constraints and produces a task whose mathematics satisfies them and whose visible or necessary textual clues make them reasonably defendable to a classifier.

### The Three Pillars
The architecture is divided into three distinct layers:
1.  **The Brain (`src/generators/`)**: Instantiates canonical mathematical problems from resolved typed configuration. It has no knowledge of how a problem is visualized or what learner action a view will request.
2.  **The Body (`src/visuals/`)**: HTML/CSS/TS renderers that run in the browser. It is organized into `views/` (individual exercise layouts), `components/` (shared UI elements), and `helpers/` (shared layout/math algorithms).
3.  **The Heart (`src/scripts/`)**: Node.js scripts orchestrating Playwright (headless browser). These scripts unite the Brain and the Body, generating problems, injecting them into the renderers, taking screenshots, and compiling the metadata.

## 2. Core Concepts & Types

### `AbstractProblem` & `ProblemStub`
Defined in `src/types/ml-engine.ts`, these types represent the JSON structure of a math problem.
*   **`ProblemStub`**: The data-only output of a Generator (`{ data }`).
*   **`AbstractProblem`**: The fully realized object injected into the dataset (`{ type, data, labels }`). Its ontology labels are resolved by orchestration, never authored by `generator.ts`.

### `RenderPayload` & `ViewTypeMap`
The data contract passed from the Playwright orchestrator into the browser's `window.renderView(payload)`. It contains:
*   `problem`: The `AbstractProblem`; `problem.labels` combines selected generator/view capabilities.
*   `viewId`: The string identifier of the view.
*   `targetLabels`: Original standard target claims retained as provenance, not emitted as artifact labels and not inspected by the pure view.
*   `isSolutionView`: A boolean instructing the renderer to display the problem with or without the solution filled in.
*   `seed`: The deterministic render seed derived from the sample identity. Views must draw **all** of their entropy from it — see `IMPL-V6` in [docs/implementation-view.md](docs/implementation-view.md).
*   `preparedView`: The admitted configuration, plan/variant identities, resolved view labels, and PRNG continuation. `withConfig` requires it and never repeats schema resolution in the browser.

To ensure end-to-end type safety between problem generators (which run in Node.js) and the React views (which run in the browser headlessly), the system utilizes:
1. **`ViewTypeMap`** (defined in [problems.ts](src/types/problems.ts)): A central contract mapping visual view identifiers to their expected mathematical data structure. A shared view may accept an explicit union of structurally distinguishable payload types, narrowing to the appropriate member before rendering.
2. **`ViewRenderPayload<TViewId>`** (defined in [ml-engine.ts](src/types/ml-engine.ts)): A utility type that automatically resolves to the correct type-safe `RenderPayload` for a specific view ID, eliminating the need for manual type assertions (`as ...`) within the view components.

**Environment Separation & Mapping:**
Because the Node orchestrator and generator configurations do not statically import the React view files (which are dynamically bundled by Vite and loaded headlessly inside Playwright via URLs), TypeScript cannot automatically inspect `window.renderView` in the browser code from the Node side. `ViewTypeMap` serves as a shared bridge, allowing the compiler to statically verify that generators specify view names compatible with the data structures the views expect to render.

### Capability Ownership and Task Projection

The clean conceptual model for target claims, dimension-neutral label declarations, capability
ownership, applicability, canonical payloads, projections, and dataset identities lives in
[docs/label-architecture.md](docs/label-architecture.md). The authoring references indexed by
[docs/README.md](docs/README.md) are normative and carry the stable rule IDs.

Operationally, matching resolves a target against a compatible generator/view pair, the generator
creates the canonical mathematical payload, and the view projects it into an observable task. Use
the architecture document's review order whenever a match, payload, or rendered artifact appears
wrong; do not reconstruct these contracts from historical plans or workflow prose.

Shared annotation validation separates required coverage from supplied-annotation consistency.
The existing Area boundary governs missing coverage. Final-set canonicality and explicit conflicts
apply in every domain, while algebra coverage exemptions permit justified optional annotations.
The versioned `src/validation/label-lenses.ts` catalog and `src/lib/label-lenses.ts` registry provide
disjoint family membership, active reference-lens IDs and the portable `label-lenses.json` release
artifact. The export resolves members once against the pinned ontology, so downstream training
does not reconstruct families from an independently installed ontology. Semantic completeness
remains with the existing mathematical and
presentation contracts; see [SPEC-13](docs/spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).

The authored annotation dependency graph lives in `src/validation/label-dependencies.ts` and uses
ontology entity references connected through relation nodes. Its activation boundary, contextual
coverage exemptions and enforcement settings live in `src/validation/label-dependency-activation.ts`.
They compile into the evaluator contract, preserving diagnostic IDs and annotation-only
evaluation. Explicit conflicts are shared with the lens catalog and apply outside coverage too. The [label-policy reference](docs/label-policy.html) embeds
data generated from both declarations. Run `npm run update:label-dependency-review` after changing
them, and `npm run check:label-dependency-review` to detect stale review data. The policy's
evolution is described in the
[completed consolidation record](docs/history/012-numeric-annotation-consolidation.md#important-decisions).

Optional `inferredLabels` on the common spec contract describes additional annotations from
the complete owning configuration. It is a fallback with no matching capability: `produces`
supports validation and semantic discovery, while only actual callback results become annotations.
The [authoring alternatives and contract](docs/spec-general.md#spec-12--inferred-annotations-are-a-fallback-without-matching-capabilities)
explain when invariants, existing schema choices or explicit profiles are preferable. Runtime and
audit integration is recorded in the [completed dependency rollout](docs/history/008-label-dependencies.md#important-decisions).

Generators own canonical mathematical payloads and their invariants. Views own presentation
and the learner action requested from that payload. Shared types carry the mathematical evidence
needed by consumers without encoding a particular layout or task projection. Specialized views
use precise entries in `ViewTypeMap`; shared renderers use explicit unions of supported contracts.
Written expression structure and evaluated calculations can be separate mathematical payload
families while reusing formatting and rendering helpers. Model matching uses their named contracts,
so a syntax consumer does not implicitly accept a calculation producer through TypeScript's
structural assignability.
Collection totals and enumerations likewise have distinct contracts: an enumeration carries its
complete counting sequence, while a total carries the collection's cardinality. Their consumers
validate the required mathematical evidence before rendering.
Target requirements remain independent learner-task participation policies. Schema resolution
translates ontology-backed capabilities into typed configuration for the owning role before
generation or rendering.

VQA judges question and solution images independently. Each request contains its own image and
mode, with no paired image or previous verdict. The system prompt explicitly permits deriving the
mathematical work required by a question; solution mode evaluates the shown work and answer.
Mode-specific verdicts and cache entries remain separate. Prompt/checklist edits change evaluation
identities without themselves changing rendered pixels or proving empirical model accuracy.

The [canonical range rollout](docs/history/010-canonical-numeric-ranges.md#after) selects a tightest upper and
strongest positive lower through ordinary schema profiles before generation. The numeric helper
`canonical-numeric-range.ts` carries inclusive bounds plus strict maximum/minimum witnesses;
`canonical-range-labels.ts` exposes their correlated matching capabilities. Module-local feasibility
checks combine them with operation, digit width, sign/zero and source-domain constraints. Unrequested
lower descriptors can complete a profile, while an explicitly requested lower remains an exact
capability requirement. Matching does not acquire range-containment or implication semantics.
Reviewed targets expand before IDs are assigned, and generator payloads remain mathematical data.
The rollout established quantity boundaries shared by producers and consumers; families not
adopted into canonical profiles retain their existing inclusive-range contracts.
The quantity interpretation for numeral and place-value representations is defined in
[SPEC-G2](docs/spec-generator.md#spec-g2--the-schema-maps-to-abstract-mathematical-configuration-only).

Dependent schema fields can read declared earlier resolved choices in the direct path, as they
already do in planned resolution. Opt-in capability alternatives retain more-specific realizations
of broad requests. Both are explicit schema contracts; the existing inference callbacks remain
independent additional annotations. See [SPEC-6](docs/spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references)
for authoring details; owner-specific proof and verification records belong with the corresponding module or plan.

Browser-loaded shared resolvers use the pure `schema-resolution-key.ts` value helper directly.
The server utility module re-exports that helper for compatibility; its inference, ownership and
content-identity dependencies stay outside the browser resolver import closure. Canonical
renderer preflight checks this boundary at runtime before publishing a dataset.

`finalizeAnnotationLabels` assembles artifact labels after resolution and inference. It removes
exact duplicates and strict specialization ancestors and establishes stable ordering. Internal
bindings, owner labels and replay receipts remain unprojected. The final-set assertion is shared
by generation, source/stored audits and export; stored rows are rejected rather than repaired.
`canonical-final-annotations-v1` changes generation identity so an authoritative `--rebuild-graph`
regenerates annotations instead of reusing pre-consolidation rows. Matching plans keep their epoch.

After type and positive-capability matching, the planner admits only valid joint schema-label
selections. Every tuple carries a versioned plan. Generation selects from it without increasing
sample counts; rendering, retry,
replay, target associations, and VQA preserve the actual selection. Generator configuration
dependencies and original-target policies share this evaluator. Matching never inspects payloads.

Plans include the complete matching input identity, including local spec imports and declared
ontology reads. Matching indexes persist plans rather than bare successful-pair references.
Versioned manifest, dependency-graph, planner, and pipeline identities prevent reuse of incompatible
artifacts. Existing artifacts remain published until the replacement transaction passes validation.
Variant sampling uses a separate deterministic entropy stream, preserving structural sample keys.

Schema alternatives may carry positive finite weights through `selectWeightedLabelSetMap` in
`src/lib/weighted-profiles.ts`. Plans retain those masses in their content hashes. Sampling uses
the product of field masses within each retained correlated assignment and conditions on the
admitted assignments; independent domains sample their own masses. Common field scales are
normalized before multiplication, and unrepresentable probability intervals fail explicitly.
Unweighted plans retain their original serialized identity and exact uniform selection behavior.
Target-only profile restrictions are normalized before either direct or planned resolution;
see [SPEC-6](docs/spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references) for
preservation and authoring requirements. Changes to this shared planning/sampling machinery
require an authoritative `--rebuild-graph` before accepting generated artifacts.

### Specs and the Union Dataset

A **spec module** (`src/spec/<module>/`) contains one education standard's competency targets. Standards can overlap; the union dataset deduplicates their generated tasks.

Target files export supported competency builders through `spec`. Reviewed targets awaiting
module implementation stay in `implementationTodos`; targets awaiting ontology support stay in
`ontologyTodos`. These backlogs remain visible in coverage without entering generation. Export
contracts and target lifecycle rules live in [target-spec.md](docs/target-spec.md).

`DatasetPermutationBuilder.applyUpperRangeVariants` provides opt-in, reviewed upper-range
expansion before target IDs are assigned. It emits ordinary target permutations through the
existing builder pipeline; loading, matching and generator configuration receive no new target
format. The [range history](docs/history/010-canonical-numeric-ranges.md#important-decisions) explains
the coordinated adoption by generators and consumers.

*   **Each standard owns a dataset folder.** `npm run generate:dataset -- --spec=<spec_module>` canonically writes to `out/dataset-<spec_module>/`, with its VQA cache in `cache/vqa-validation/dataset-<spec_module>/`. Regenerating one standard never touches another's samples, and generation never depends on a host Vite server.
*   **Every generated standard has a complete dependency manifest.** `manifest.json` persists a versioned, planner-epoch-bound graph from matching and validation policy, target/generator/view capabilities, compatible module pairs, and successful match tuples through generator/view generation pairs, shards, images, VQA records, asset-index records, and coverage records. Capability nodes depend on the relevant ontology entities, including schema choice restriction labels, and their ancestor relations. Module implementation nodes remain separate so an output-only code edit does not cause rematching. Each generation-pair entry records sample counts and renderer identity and separates render nodes (pair, image, shard) from validation nodes (VQA). Node identities capture the pair's inputs and row content. A definition-only ontology change can therefore invalidate VQA without scheduling pixel generation. Direct edges explain every invalidation. Image nodes record byte digests and sizes, and each VQA node's input hash is the exact expected cache key. `checklist.md` and the dedicated VQA validation policy participate only in VQA-node dependencies, while the canonical standards tree, generated explorer files, favicons, and unrelated public files are absent from dataset dependencies. Shared render code and the public icon library remain explicit inputs. The icon library is indexed once as individual asset records: a literal `/icons/...` reference creates one source edge, while a template reference creates conservative edges to all matching records. Runtime asset choice stays in the view, but changing one icon reaches only views whose literal or template collection can select it. A request-local source index discovers and digests overlapping generator/view dependencies once.
*   **Generation publication and history.** Manifest schema 10 publishes compact `manifest.json` and `execution.json` together in `out/.dataset-store/dataset-<spec>/generations/<generation-id>/`. The manifest binds the execution log by SHA-256 and length. The log stores node IDs once and uses numeric references for changes, the schedule, and causal paths. Ordinary snapshot readers open the manifest and check the log's presence and size. `readDatasetExecutionPlan` verifies and decodes the current log on demand. To recover a current generation with a missing or damaged log, run plain, unfiltered generation. A clean `--affected` run or an unchanged `--rebuild-graph` can exit before publication. Retention reports damaged logs and can remove their bundles when they become eligible during an explicit cleanup apply. It understands both this format and historical flat `<generation-id>.json` files. Upgrading an existing manifest requires a full dataset run covering every pair and both splits. [Canonical rollout](docs/plan/half-time-review/README.md#rollout-and-remaining-work)
*   **A golden snapshot pins the manifest builder's graph.** `src/lib/dataset-manifest.test.ts` builds a fixture that contains every node kind and compares its complete `dependency_graph` with [src/lib/fixtures/dataset-manifest.graph.json](src/lib/fixtures/dataset-manifest.graph.json). A lost or wrong edge fails no other test. It appears later as a false cache hit, where `--affected` reuses an image, shard or coverage record that should have been rebuilt. Each node's `input_hash` covers only that node's own inputs, so each legitimate cause changes a small, known set of lines:
    *   **An `edugraph-ts` content change:** the changed `ontology:` and `ontology-definition:` nodes, and the VQA records that depend on a changed definition.
    *   **`GENERATION_PIPELINE_VERSION`** in `dataset-manifest.ts`: the `pair:` hashes.
    *   **`MATCHING_POLICY_EPOCH`** in `matching.ts`: the `matching-policy:` node, the `match:` nodes, and each plan's `inputHash` in `matching_index`.
    *   **`DEPENDENCY_PLANNER_EPOCH` or `DEPENDENCY_GRAPH_SCHEMA_VERSION`** in `dependency-planner.ts`: the `planner_epoch` or `schema_version` field, plus the node shape that a schema change introduces.
    *   **A deliberate graph change**, such as removing files from a closure: exactly the nodes and edges that the change names.

    When the snapshot fails, name a cause from this list for every changed line. Update the golden only when every line has a cause: run `npx vitest --run src/lib/dataset-manifest.test.ts -u`, and name the cause in the commit message. A line without a cause is a regression in the builder: fix the code and keep the golden. `check:affected` never writes snapshots, so a deleted golden fails instead of being recreated.
*   **Dependency changes are planned before scoped rendering.** The planner compares content hashes and direct edges, then follows reverse edges from both the previous and current graph so removals and rewiring cannot strand stale dependents. It emits an affected-only topological schedule, reusable content-addressed outputs, compact causal predecessor links, and structured linear-work counts. A planner-epoch change is a clean miss. If an explicit generator/view scope omits an affected pair, generation stops before Chromium starts and reports the first causal path instead of silently widening the operation or publishing stale siblings.
*   **Development no-op detection is an acceleration index, not cache identity.** The manifest stores the Git base, dirty paths, hashes of graph-relevant files, renderer identity, and exact ontology provenance. The host generation wrapper checks an unscoped `--affected` request before starting Docker; live validation performs the same check before loading catalogs. Both reuse the persisted graph when candidate bytes and these explicit identities are unchanged. Beside the observation, the manifest records `pipeline_machinery` for the runtime import closure of the generation and validation scripts, excluding files that are already graph inputs. It records byte hashes for runtime sources and checks omitted type files reached by ordinary imports for runtime activation. This baseline needs no Git, so it is recorded even when the observation is not and is checked before the Git observation. A changed machinery file stops every generation and live-validation run that would reuse the persisted graph, naming the files and asking for a full `--rebuild-graph`; a manifest without this baseline asks for the same one-time rebuild. A missing observation, unavailable history or an ignored authored file only forces normal graph planning, so a setup that cannot record an observation never loops on the rebuild hint. The baseline never enters graph, sample or cache identities.

    The guard has two known limits, and `--rebuild-graph` does not cover either, because it re-executes only nodes whose identity changed:
    *   A file that is both machinery and a graph input, such as `src/lib/final-annotations.ts`, invalidates only the nodes that import it. A behavioral change there needs a `GENERATION_PIPELINE_VERSION` bump in `src/lib/dataset-manifest.ts`, which enters every generation-pair identity.
    *   Render configuration outside the import closure (`vite.config.js`, `src/partials/head.html`, `src/fonts.css`, the container scripts) is neither watched nor an identity input. A pixel-affecting change there needs `--reset-graph`, or a new version suffix on `CANONICAL_RENDERER_ID` in `src/lib/render-environment.ts`, which also enters every generation-pair identity. The canonical container runs only read-only Git observation commands through the existing workspace mount so its final manifest can record this observation. When reconstruction proves that only the observation changed, generation transactionally publishes that metadata without rendering; the next run can therefore be a true no-op even after an output-neutral edit or commit. Git commits never enter artifact keys. New module/spec/checklist/asset files, relevant ignored files, unavailable history, or any ambiguous observation force normal graph reconstruction. Strict release audit never uses this shortcut.
*   **Ontology semantics are record-addressed in the dependency graph.** The exact installed `edugraph-ts` package is the current ontology source; there is no second accepted semantic snapshot. A change to its locked provenance authoritatively reconstructs the complete graph. Targets, generators, and views depend on the transitive `partOf` and `specializes` closures of only their labels; matching uses only `specializes` for capability substitution, while `partOf` remains structural provenance. VQA records additionally depend on definitions of the labels they claim. Comparing those newly built entity, relation, and definition nodes with the previous graph keeps downstream execution semantic and local: an unrelated ontology record is reusable, while a definition-only change can reach VQA without reaching pixels. Persisted rows with labels removed from the installed ontology retain their image and shard records, but receive no current VQA key. Explicit missing-label dependencies invalidate those images and require their owning pairs to regenerate; planning does not rewrite their metadata or invent replacement definitions. Unversioned package mutations are not development inputs; canonical work uses the exact lock provenance. Standard membership is authored in `src/spec/<module>/`; canonical standards trees under `public/coverage/` document that coverage in the explorer and are not dataset-generation inputs.
  The [ontology adoption history](docs/history/011-arithmetic-and-formal-boundaries.md) explains
  the restored arithmetic structure and formal-companion activation.
*   **The union dataset (`out/dataset/`) is derived**, built by `npm run merge:dataset` from every non-isolated standard in precedence order. It is the released artifact; treat it as a build output, never as a source of truth — the merge replaces it wholesale. Its public rows are compact projections containing only `file_name`, `labels`, and `solution`; operational identity remains in the source standard datasets.
*   **Matching reuse preserves generation order.** Fresh, delta and source-only incremental matching use authored target order and the same discovered module-pair order. Persisted graph keys are sorted for stable storage; that serialization order must not decide which target reserves a duplicate task first. Selected module catalogs retain discovery order by relative path. This preserves sample attempts, seeds, annotations and target associations when only rendering code changes.
*   **The merge deduplicates identical tasks across standards.** The first standard in merge order keeps the exercise and later ones report it as duplicate overlap. Same-split dedup is scoped per view by `task_fingerprint`, the hash of problem data plus the deterministically resolved view configuration. The validation split separately excludes any `content_fingerprint` already in train, even when its configured task differs, so mathematical payloads cannot leak across the split boundary. Generation applies the same two rules within a standard (scoped per module, since a view has only one generator). Question and solution are independent draws of one exercise, so exercises are kept or dropped whole. Operational target associations from a dropped exercise transfer only to a retained sample with the same task fingerprint whose actual selected labels are admitted by the associated target plan; a data-only validation collision is excluded but cannot represent the other task. The public row and image remain singular, while the asset index can expose a reused sample under every exact target label set it actually evidences.
*   **Union membership follows module metadata.** A module can declare `isolated = true` in `_module.ts` to exclude its samples from the union. Files prefixed with `_` describe the module rather than contributing targets, so target loaders skip them.
*   **Merge precedence** is ascending `unionOrder` (default 100), ties broken by name. Declare a higher `unionOrder` when adding a standard so established ones keep their samples and the newcomer contributes only its delta.

Target IDs are unique within their own spec module. Sample keys and filenames are interpreted
inside that spec's dataset folder, while metadata records the originating `spec`. The union
does not require globally unique target prefixes: it reads each generated standard
separately, preserves its metadata, and selects contributions by task fingerprint and
merge precedence.

**Known limitation — equivalent competencies are only collapsed within a spec module.** Target-level deduplication before generation (`deduplicateTargetPermutations` via `normalizeAndValidateSpec`) reduces identical label sets to one representative only within that standard. Separate standards still generate independently; the union sees their rendered tasks rather than their target equivalence and removes only exercises whose task fingerprints actually coincide. Cross-standard competency equivalence would therefore require a separate union-level target normalization design.

### Sample Identity & Determinism
Within one spec dataset, every sample has a **structural identity**: the tuple `(target.id, generatorId, viewId, split, mode, instanceIdx)`, canonicalized as a *sample key* (`<target-id>~<label-hash>#<generator-id>#<view-id>#train#solution#inst:0`). Everything entropy-related is a pure function of this identity, implemented in `src/lib/generation.ts`:

*   **Generation seed**: `computeSampleSeed(sampleKey, attempt)`. The `attempt` counter is a retry salt — when a generator returns `null` or produces a duplicate task (or validation-leaking content), the pipeline retries with the next attempt, which deterministically yields a different draw. The *winning* attempt is recorded in metadata and the VQA cache, so any sample can be replayed in isolation.
*   **Render seed**: passed to the browser as `payload.seed`. The orchestrator resolves view config once under the admitted selection and records the resulting PRNG continuation. `withConfig` restores that continuation and consumes the prepared config.
*   **Filenames**: `computeSampleFilename(identity)` — stable and unique by construction, so filenames never shift when unrelated samples change.
*   **Content fingerprint**: `computeContentFingerprint(problem.data)` — an identity independent of object-key order for the mathematical payload, used to prevent train/validation leakage. Arrays retain their order unless the owning payload contract explicitly defines an equivalence projection. `MeasurementLinePlotFractionProblem` treats its five indistinguishable beaker observations as a multiset: identity sorts a copy of `observationNumerators`, retaining multiplicities, denominator and the complete arithmetic relation. Native payload order, shuffling and entropy consumption remain unchanged.
*   **Task fingerprint**: `computeTaskFingerprint(problem.data, resolvedViewConfig)` — the same mathematical identity projection plus object-key-order-independent resolved configuration for what the selected view actually asks. It governs same-split reuse and target associations, so equal generator data with different view parameters remains distinct. The browser consumes exactly that prepared configuration. A retained sample can represent another target only when its actual selection is admitted by that target's plan; deduplication does not merge capabilities from different draws.
*   **Image byte audit**: `src/lib/dataset-image-audit.ts` groups SHA-256 digests of actual PNG files across every generator, view, mode, and split. This catches payloads with different task fingerprints that nevertheless render identically. Conflicting normalized label sets, conflicting question/solution flags, and train/validation overlap are errors; redundant copies with identical annotations within one split are warnings. It reports the hash, paths, and annotations without deleting images or merging labels. Strict dataset audit verifies stored image digests and sizes in the same file-read pass; union merge audits the materialized public rows and files before reporting success.
*   **Val split membership**: `isValTuple(target.id, generatorId, viewId, ratio)` — a pure function of the matched tuple, so val membership survives unrelated reorderings. Allocation is per tuple, not per target: targets differ by an order of magnitude in how many tuples they match, so target-level allocation produced a split far below the requested ratio and left most views with no validation samples at all.

The consequence: a code change only invalidates the samples whose identity inputs it actually touches. Sample identity remains pipeline metadata and is not part of the generator payload.

Family-specific identity projections carry an explicit version beside their owning implementation.
`dataset-manifest.ts` incorporates that version into the generation-pair node's input hash for
the declared problem type; unrelated families retain their existing hash inputs.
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

## 3. Script Reference

Executable repository scripts declare their options through the shared strict parser in
`src/lib/cli.ts`. Value options use `--name=value`; switches use `--name`. Unknown options,
positional arguments, empty/missing values, values on switches and duplicate singleton options
fail with the command's usage line before operational work. Explicit repeatable options, such
as `--keep-generation`, remain repeatable. Existing aliases and per-command npm environment
precedence are preserved. Use npm's `--` separator so arguments reach the script.
The host and container generation commands share one option declaration, and validation treats
`generator=` or `view=` inside a report path as ordinary path text.

### Standards Explorer
`src/index.html` is the root Vite entry for the standards coverage explorer.
`src/standards-explorer.html` is a compatible direct URL, and `src/modules.html` hosts the
renderer/view directory. The React application
lives under `src/standards-explorer/`, uses Zustand for
its navigation and selection state. Production defaults to the `latest` coverage routes,
which contain the snapshot published with the latest dataset release, and exposes a
Release / Preview selector. Preview reads the deployed-main snapshot under
`public/coverage/preview/` and is addressable with `?view=preview`; Release omits the query
parameter and reads `public/coverage/latest/`. Each snapshot contains
`ccss-tree.json`, `ccss-coverage.json`, and `coverage-manifest.json`; the manifest records
the schema version, channel, source ref and SHA, generation time, and ontology version.
Run `npm run dev` and open `/` for local working-tree development; open `/modules.html`
for direct renderer previews.
Vite intercepts the three preview routes and serves them from the newest completed local
snapshot. **Refresh local data** explicitly builds working-tree coverage, the local asset
index, and a copy of every selected PNG under `temp/standards-explorer-preview/<id>/`.
The refresh endpoint streams newline-delimited progress events to the explorer so the status
panel reports each build stage while the immutable snapshot is being prepared.
Snapshots are versioned and become visible only after their manifest is written, so a
failed refresh leaves the previous one intact. Reloads and source edits do not rebuild or
invalidate data implicitly. Vite neither watches nor streams from `out/`, preventing the
explorer from retaining Windows handles across atomic dataset swaps.

Released sample thumbnails are intentionally separate from those coverage views. The
explorer always loads `/dataset/asset-index.json` as its publication baseline; the development server
always proxies that path to the deployed explorer. The index groups every retained public
row by its requested target label set; question and solution rows remain independent
samples. Each released image URL is constructed from the index's Hugging Face repository,
immutable release revision, split, and file path.

On `localhost` and `127.0.0.1`, a Released / Local selector changes only the active sample
image source. Local sets `assets=local` and loads `/dataset/local-asset-index.json` from the
same immutable snapshot. Its image route serves the copied snapshot PNGs, so ordinary
browsing never reads generated standard datasets and local preview does not require a
merged union. Refresh again after target, generator, view, ontology, or dataset changes;
the explorer shows an explicit loading state while coverage, the index, and images are
materialized. Production hosts do not render the image-source switch and always resolve
images through the release-pinned Hugging Face URL. Their separate Release / Preview
selector changes the complete coverage snapshot while retaining that published asset index.
Release therefore reports the internally consistent published state; Preview compares the
deployed `main` competencies with the same released evidence to expose next-release readiness.

The released index remains loaded in both modes, but status evidence follows the selected
asset source. A dataset-covered leaf is `Released` only when every implemented competency
permutation has an exact canonical label-set match with at least one sample in the active
index; otherwise it is `Ready`. Released mode therefore reports actual publication state,
while Local mode previews whether the immutable working-tree snapshot satisfies the same
asset-evidence invariant before publication.

The production explorer is hosted by Firebase Hosting at the `edugraph-coverage` site
in the `edugraph-438718` project. `.firebaserc` maps the local hosting target,
`firebase.json` serves the root `dist/index.html` directly and requires revalidation for
the mutable coverage JSON and released asset index routes, and
`.github/workflows/deploy.yaml` is a reusable workflow that regenerates and validates
Preview from an exact main SHA, resolves the repository's explicitly marked latest GitHub
Release once, and downloads both Latest coverage and its matching asset index from that tag
before building and deploying the Vite application. The release stores the
three immutable coverage files plus `asset-index.json` as individual assets, so deployment needs no historical
checkout and the browser makes no cross-origin request. The workflow can also be started
independently with `workflow_dispatch`. It uses the same Workload Identity Federation
provider and Firebase service account as the sibling `edugraph-editor` project; no
persistent Firebase token is stored in GitHub.

GitHub Actions keeps validation and publication separate. Pushes to `main` run the
build, complete test suite, and repository checks through the local `quality-gates`
composite action. Main validation also reconstructs and validates an immutable coverage core in
job-local temporary storage. Coverage cores and development observations are not shared between
jobs or workflows through `actions/cache`; validation, deployment, and release each perform their
own authoritative reconstruction from the checked-out sources. The `setup-node` npm cache only
accelerates dependency installation. A version tag repeats those gates, generates CCSS in the pinned
canonical container, runs the strict read-only cache audit, merges the release dataset,
generates and validates the released asset index, label-lens catalog and release coverage snapshot,
publishes the dataset to Hugging Face, creates or updates the matching GitHub Release with those
artifacts, explicitly marks
it Latest, and only then dispatches the explorer deployment workflow on `main`. A
successful main validation also calls that reusable workflow with the validated commit
SHA. Keeping deployment in a branch-context run satisfies the Google Workload Identity
provider's branch trust condition without allowing release-tag refs.
Release asset-index validation loads the normalized CCSS production targets and fails if
any exact target permutation has no associated released sample. Run the same validation
locally against the merged artifact before creating a tag; the release workflow repeats it
before publication. This is the publication gate behind the explorer's `Ready` to
`Released` transition. Earlier standards-spec validation proves every active target has a
compatible generator/view path, while the asset index additionally proves that the exact
target survived generation, deduplication, splitting, and merge.
After merge, the workflow writes `out/dataset/label-lenses.json` with the release tag as
`dataset.revision` and the checked-out commit as `source.sha`. The publication action requires
and validates that file before uploading the Hugging Face dataset root; the GitHub Release
attaches the same file bytes. Both copies therefore describe the same immutable dataset revision.
A clean checkout is required by catalog generation and validation; ignored build outputs are
allowed. After publication, verify the catalog asset on GitHub and the same-tag Hugging Face
root, including equal bytes and matching revision/source/policy provenance.
The release workflow's manual trigger accepts an existing `release_tag` and repeats the
same full gate and publication path; use it to retry or backfill a tag rather than
constructing Release assets by hand.
Live Gemini VQA is a local development operation and never runs in either workflow.
All host-side workflows use Node.js 24 LTS, matching the local `.nvmrc` and the
`package.json` engine constraint. Production deployments are serialized through the
`coverage-explorer-production` concurrency group. Canonical generation still executes inside its pinned
Playwright image, so changing the host runtime does not change the renderer identity.

### `src/scripts/map-standards.ts`
* **Execution**: `npm run generate:standards-explorer -- [--output-dir=<path>] [--channel=latest|preview] [--source-ref=<ref>] [--source-sha=<sha>] [--rebuild-graph]`
* **Function**: Reads the tracked canonical standards tree, regenerates dataset coverage metadata and authored-package
  task backlog consumed by the standards explorer, plus the snapshot manifest. Implementation
  and ontology tasks are grouped by stable package id. It shares the coverage builder with
  the local refresh script so development and deployment semantics cannot drift. The default output is
  `public/coverage/preview/` for an explicit manual snapshot; release and deployment
  workflows pass explicit output directories and source identity. Normal local preview
  does not run this command. One run loads the type graph and module catalogs once, builds one
  compatible generator/view index, matches all unresolved targets in one batch, and associates
  targets with standards through a shared prefix index. The final structured work-counter line
  reports physical source reads, index builds, posting traversal, candidate checks, and standard
  lookup work for complexity regression diagnosis.
  Before those catalogs are loaded, local development consults a selection-addressed observation
  under `temp/coverage-core/.observations/`. Git identifies only candidate paths since the last
  successful operation; recorded content hashes and extracted problem-type records then prove
  whether the semantic coverage inputs are unchanged. A proven-clean observation resolves the
  immutable core key without catalog loading. New structure, changed semantic records, changed
  standards or ontology provenance, missing history, or ambiguous observation reconstructs the
  complete linear identity. The repository digest includes the parsed `ViewTypeMap` and named
  union membership from `src/types/problems.ts`. Coverage hashes the runtime closure of each spec
  and watches excluded type files for changes that introduce runtime code.
* **Input identity**: Routine coverage reads `public/coverage/ccss-tree.json` and records its exact
  path, byte length, and SHA-256 digest; it performs no network access and retains no raw standards
  cache. Coverage derives the used ontology closure directly from the exact installed package.
  Coverage manifest schema 4 contains input
  schema 5: the canonical tree identity, exact `edugraph-ts` package provenance, the used ontology
  semantic hash, repository ref/SHA/content digest, selection options, and optional asset-index
  digest. Repository content here is the exact authored semantic coverage source set: CCSS target
  specs, generator/view capability specs plus their reachable local model
  imports, and the extracted generator/view problem-type declarations. Renderer bodies and
  unrelated implementation files do not churn the core. Coverage, matching, cache, and workflow
  machinery are outside this key and require explicit `--rebuild-graph` after behavioral changes.
  Coverage uses the shared model catalog, which
  never imports generator classes or view renderers and never executes a generator as a probe. The
  `core_input_key` uses this content digest rather than the Git commit and excludes
  projection metadata—the channel, human-readable source ref, source SHA, package version, and
  generation timestamp. Equivalent content from `main` and a release tag therefore resolves to one
  core. During development, `validate:coverage` uses the same observation proof before loading
  catalogs. `--rebuild-graph` reconstructs the expected key from the current checkout; CI,
  deployment, and release validation always pass it. Both modes fail closed on any missing, stale,
  internally inconsistent, or unverifiable identity.
* **Immutable core and projections**: `src/lib/coverage-core.ts` stores the standards tree and
  timestamp-free coverage data under `temp/coverage-core/<core_input_key>/`. A completion manifest
  records the exact core byte length and SHA-256 digest; readers verify both before reuse, and an
  incomplete or corrupt entry fails rather than being silently overwritten. `latest` and `preview`
  output directories contain projections that add only channel, source-ref, and generation-time
  metadata. The core key uses the semantic hash of the ontology closure actually referenced by
  CCSS rather than the package version; an unrelated entity update reuses the core, while the
  projection still records the current ontology version. On a local hit the mapper performs no
  generator/view discovery or target matching. The observation is an untracked acceleration index,
  never part of the core key and only published after a successful operation. CI, release, and
  deployment pass `--rebuild-graph`: the full coverage computation remains the authoritative gate.

### `src/scripts/refresh-local-explorer.ts`
* **Execution**: Invoked by the local explorer's **Refresh local data** action.
* **Function**: Builds working-tree coverage, replays the union asset selection, and copies
  the selected PNGs into a complete versioned snapshot under
  `temp/standards-explorer-preview/`. Vite serves only the newest completed snapshot; it
  neither watches nor streams from `out/`. Reloading the explorer therefore performs no
  dataset reads, and canonical generation can atomically replace a standard dataset while
  an older snapshot remains open in the browser. Refresh retains the newest two completed
  snapshots and best-effort removes older versions after open response streams have closed.
  It reads the same tracked canonical standards tree as release/deployment coverage,
  includes the selected local asset-index digest in the coverage input identity, and reuses the
  same immutable core store when that complete input is unchanged. PNGs are admitted once into
  the content-addressed `.assets/` pool and hard-linked into later snapshots (with a copy fallback
  when links are unavailable), so an unchanged refresh writes no duplicate image bytes. The result
  record reports blob writes, reuses, links, and bytes written.

### `src/scripts/generate-asset-index.ts`
* **Execution**: `npm run generate:asset-index -- --revision=<release_tag_or_commit> --output=<path> [--repository=<owner/dataset>]`
* **Function**: Independently replays the union selection over the operational metadata of
  every non-isolated spec, resolves each retained row back to its requested target labels,
  and writes the released dataset asset index. The output contains every retained question
  and solution row as an independent sample; it does not pair modes or cap visual variants.
  A retained physical sample may appear in multiple label-set groups when generation or
  union deduplication recorded that it evidences multiple exact target permutations.
  This is a release/CI operation; local development uses the explicit explorer snapshot instead.
  Release automation writes `temp/release-assets/asset-index.json`. The revision is
  required and rejects `main`, ensuring browser URLs remain release-pinned.

### `src/scripts/validate-asset-index.ts`
* **Execution**: `npm run validate:asset-index -- [--index=<path>] [--dataset-dir=<path>] [--spec=<spec_module>]`
* **Function**: Validates the asset-index schema and release revision, canonical label-set
  grouping, independent sample modes, exact correspondence with the merged public metadata,
  ontology-aware requested-label coverage (each published capability may be equal to or more
  specific than the requested claim), and on-disk image presence. With `--spec`, it additionally
  requires exact asset evidence for every normalized production target permutation. Defaults
  to the local public index and `out/dataset`; release passes its temporary index with
  `--spec=<spec_module>` so a target cannot remain `Ready` after publication.

### `src/scripts/generate-label-lenses.ts`

* **Execution**: `npm run generate:label-lenses -- --output=<path> --revision=<release-tag-or-40hex> [--repository=<owner/dataset>] [--source-sha=<40hex>]`
* **Function**: Writes deterministic, timestamp-free JSON for the resolved annotation lens catalog.
  The default repository is `christian-bick/edugraph-exercises`. The source SHA defaults to Git
  `HEAD`; an explicit `--source-sha` must equal it. A release tag must match the locked ontology
  version; mutable branches such as `main` are rejected. Both commands require a clean worktree,
  allowing ignored generated output. They do not generate images, alter annotations or call VQA.
* **Artifact**: `schema_version: 1`; `dataset` contains repository and immutable revision; `source`
  contains the exact SHA; `ontology` records package, version, dependency, resolved URL and package
  integrity; `lens_policy_hash` binds the resolved policy. `catalog` contains its own version,
  twelve disjoint lenses and explicit conflicts. Each lens has `id`, `root`,
  `completeness: "owner-contract"`, and sorted resolved `members`. Roots, members and conflict
  labels use full ontology IRIs. The current pinned catalog has 101 eligible members.

### `src/scripts/validate-label-lenses.ts`

* **Execution**: `npm run validate:label-lenses -- --catalog=<path> --revision=<release-tag-or-40hex> [--repository=<owner/dataset>] [--source-sha=<40hex>]`
* **Function**: Reconstructs the expected export from the current registry, locked ontology and
  supplied dataset revision. It rejects stale or mutated membership, duplicate members, unknown fields,
  mismatched policy hashes, and incorrect ontology/source/dataset provenance. Passing JSON syntax
  alone is insufficient. Run from the same clean source commit used to produce the release.

After merging the release dataset, prepare its catalog using the same candidate revision as the
asset index. A candidate tag may be supplied before tag publication:

```bash
npm run generate:label-lenses -- --output=out/dataset/label-lenses.json --revision=<candidate-tag>
npm run validate:label-lenses -- --catalog=out/dataset/label-lenses.json --revision=<candidate-tag>
```

Downstream consumers normalize short annotation names to the exported full IRIs and derive active
lens IDs only from **gold/reference presence**. For each active lens, compare the predicted member
set with the complete gold member set; missing, extra or less-specific substitutions are errors.
An absent family is masked for that example, including predictions within it. Keep labels outside
the catalog under the classifier's ordinary supervision. The four operand-width roles are separate
families. Do not expand ontology ancestors during this exact-set comparison or use predicted
presence to activate supervision. The dataset-side authoring contract is
[SPEC-13](docs/spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence);
its coverage activation graph is not a classifier loss mask. No public metadata field is added.

#### `src/scripts/generate-dataset.ts`
The container-internal pipeline orchestrator.
*   **Execution**: The canonical wrapper invokes `npm run generate:dataset:internal`; direct host execution is rejected. The public command is `npm run generate:dataset -- --spec=<spec_module> [--generator=<generator_name>] [--view=<view_id>] [--affected] [--rebuild-graph] [--reset-graph] [--training-only] [--concurrency=<positive_integer>]`. `--rebuild-graph` and `--reset-graph` are mutually exclusive, full-only, and cannot be combined with `--affected`, module/view filters, or `--training-only`.
*   **Function**: Loads targets and catalogs, builds the type-compatible module-pair index once, and resolves matched `(target, generator, view)` tuples through `src/lib/matching.ts`. An affected run first consults the persisted file-to-node ownership index. A clean authored-input delta exits before container startup; an existing generator/view source change patches recorded source nodes, finds exact affected pairs through reverse edges, loads only their modules, and reuses persisted successful matches when selected capability hashes are unchanged. The partial publication rebuilds every affected execution subgraph, including validation-only dependents, while scheduling pixels only for render-affected pairs. Capability changes, newly discovered structure, or ambiguous state fall back to the complete linear planner so new matches cannot be missed. `--rebuild-graph` bypasses all such shortcuts, performs complete indexed matching and graph construction, compares that authoritative graph with the previous graph, and executes only the changed render closure. A locked ontology-provenance change invokes the same behavior automatically. `--reset-graph` alone discards the previous graph and regenerates every pair to establish a new baseline. Validation-only graph changes are published transactionally without starting Chromium. The resulting tuple set is shared by train generation, validation generation, preflight, and manifest construction. Before scoped rendering, the pipeline rejects a scope that omits affected pairs. It then generates one question and one solution sample per tuple with structural seeds and renders them headlessly through the Vite server owned by the same Docker container. The final structured work-counter line exposes catalog, type-index, matching, and source-index work.
*   **Capture bounds**: Playwright screenshots the shared `#view` mount point. Its common stylesheet shrink-wraps ordinary content with `width: fit-content` and caps it at the canonical viewport with `max-width: 100vw`; only views whose outermost element explicitly requests viewport width retain a full-width canvas. See `IMPL-V10` in `docs/implementation-view.md`.
*   **Renderer preflight, page reuse and failure collection.** Before opening an output transaction, the pipeline visits the views matched by the selected scope, verifies a successful document response and the `window.renderView` hook, and rejects page errors or genuine local-resource failures. Up to four preflight workers hand their loaded pages to the run-wide render pool. It allocates one context and page per worker (8 workers by default, configurable with `--concurrency`), keeps same-view work together, and lets idle workers help with the remaining views. Sample generation retains module order and generates train before validation for each module. The pool preserves the network-idle, font/image readiness and settling waits. On a render or `ViewValidationError`, the worker replaces the page and continues with sibling samples. Any failure rolls back the staged transaction. Metadata is written in the existing split and module order after successful rendering.
*   **Render work counters.** The final `[Work counters]` line includes `render.preflight.*` and `render.*` counts for contexts and pages created and navigations attempted. `navigation_ms` sums navigation and document readiness times across workers. `render.sample_ms` sums per-sample browser rendering and capture time, including failed attempts. The sample counters report attempts, successful captures and failed samples separately. Parallel worker timings are cumulative. Rendering paths emit the counters even when preflight or rendering fails.
*   **Splits**: Train samples are generated for every tuple; validation samples for the ~25% of tuples selected by `isValTuple`. Both use the same identity-based seeding with the split as a key component. Audit the result with `report:splits` — a tuple whose content space is too small to yield a draw disjoint from train produces no validation sample, which that report surfaces.
*   **Split dependency direction (invariant)**: **train generation never depends on validation generation; validation always depends on train.** Train is generated first into its own fingerprint index, and the val pass only reads that index. The asymmetry is required, not incidental: train is the primary artifact and must be reproducible on its own, while validation cannot be disjoint from train without being constrained by it. Verify with `npm run generate:dataset -- --spec=<spec_module>` followed by `npm run generate:dataset -- --spec=<spec_module> --training-only` — the train split must come out byte-identical. The practical consequence is that a generator change shifts train content, which can change which validation draws survive dedup; `report:churn` classifies that as an *attempt shift* and it is expected, not a determinism regression.
*   **Dedup**: Task fingerprints per (module, split, view), covering **both modes** — a question never repeats a solution's configured task or vice versa. Validation additionally rejects every mathematical content fingerprint already in train. A collision triggers a deterministic retry on the next attempt; the winning attempt is recorded. If every question attempt collides, the target is associated only with an existing physical sample carrying the same task fingerprint; a train content collision with a different task can exclude a validation draw but cannot represent it. A solution that exhausts its retries falls back to the question's task shown solved. The module scope keeps `--generator=X` reproducing exactly what a full run produces for that module, and costs nothing because no view is rendered by more than one generator.
*   **Metadata**: Each standard image row records its operational identity: `sample_key`, `spec`, `target_id`, optional additional `target_associations`, `generator`, `view`, `mode`, `instance`, `attempt`, `seed`, `content_fingerprint`, `task_fingerprint`, plus `labels`. The association list preserves exact competency provenance when several targets share one physical task. The problem data supplies the content fingerprint; prepared view configuration and the complete plan/replay receipt are retained in operational metadata for exact reproduction. Generators do not author a separate descriptive id or ontology annotations; structural sample identity remains separate from content and task equivalence.
*   **`--training-only` Flag**: If specified, skips validation sample generation, rendering, and metadata writing.
*   **Output**: `out/dataset-<spec>/current.json` is the small atomic pointer for every standard dataset. Immutable pair/split shards and complete generation manifests live beside it under `out/.dataset-store/dataset-<spec>/`. Readers use `src/lib/dataset-store.ts`; they do not assume physical split trees. The released, materialized `out/dataset/` is produced by `merge-dataset.ts`, not by this script.
*   **Transactional output**: Rendering uses a private staging directory. Each changed `(generator, view, split)` unit is admitted under its content hash, a complete immutable generation manifest is written after all shards verify, and publication atomically replaces only the pointer directory. Any planning, preflight, generation, or render failure removes private state and preserves the previous pointer. A dataset without the current pointer format is unsupported and must be replaced by one unfiltered full generation before scoped shard replacement.
*   **Filesystem contention**: Store publication retries `EACCES`, `EPERM` and `EBUSY` renames with bounded backoff (1.5 seconds of total waiting per rename), including Windows-backed mounts inside Linux Docker. It preserves atomic renames and verifies an already-created immutable shard before reuse. Persistent failure still aborts. If the operating system also prevents restoring the old pointer, its backup is retained for recovery; terminal cleanup releases the writer lock even if temporary-file removal fails.
*   **Scoped and affected replacement**: `--generator=X` replaces that generator's rows in both splits. Adding `--view=Y` narrows the cartesian scope. `--affected` derives exact generator/view execution units from the persisted dependency graph and writes only those shards; a clean plan exits before Chromium, while missing trusted delta state explicitly requires one full baseline. Exact pair selection prevents a changed view of one generator from replacing sibling pair shards. Every explicit scope is accepted only when it contains the complete affected closure and every pair that no longer matches, since an unselected pair keeps its rows; otherwise the diagnostic identifies the first causal path or removed node outside it.
*   **Problem-type membership and source dependencies**: Each view capability hashes its accepted generator problem types. The development observation watches the parsed `ViewTypeMap` and named union membership in `src/types/problems.ts`. A membership edit triggers current catalog matching, which can add or remove compatible pairs. Matching and rendering omit explicitly erased imports and eligible runtime-inert TypeScript files from their source closures. The observation watches excluded files reached through ordinary imports so it can replan if they gain runtime code. Imports that can observe a module at runtime retain their source dependencies. The label dependency audits retain the full source closure for source inspection.
*   **Type-file invalidation counter**: `dataset.images_affected_only_by_type_files` in `[Work counters]` counts existing image nodes reached exclusively from the seven source paths in [D1](docs/plan/half-time-review/05-delta-generation.md#d1--an-edit-to-a-type-file-re-renders-everything). The planner checks both graphs for other causes and treats a changed match plan's contents as an independent cause. Clean no-ops report zero. Runs without a comparable pre-render plan omit the counter. The new view capability identities allow real membership changes to propagate directly from each affected capability.

#### `src/scripts/generate-dataset-container.ts`
The only public dataset-generation entry point.
*   **Execution**: `npm run generate:dataset -- --spec=<spec_module> [--generator=<generator_name>] [--view=<view_id>] [--affected] [--rebuild-graph] [--reset-graph] [--training-only] [--concurrency=<positive_integer>]`.
*   **Function**: Runs the internal generator and its own Vite server in the immutable Playwright Linux/AMD64 image declared by `src/lib/render-environment.ts`. The renderer binds only inside the container on dedicated port `4173` with `strictPort`; no host server or host port participates. The repository is mounted and copied into the container filesystem before startup so Windows bind-mount latency does not slow module discovery; only transactional `out/` writes flow back to the host. The npm download cache is mounted, while Linux `node_modules` lives in a separate Docker volume keyed by the package lock and renderer digest. A warm run therefore skips `npm ci`; changing either input creates a fresh dependency volume automatically.
*   **Workflow boundary**: Full, scoped, development, VQA, CI, and release generation all use this wrapper. Host Vite remains available only for interactive view replay and the standards explorer; it is never a dataset-generation prerequisite.
*   **Assets and settings**: Inter and Roboto Mono are pinned local package assets. Browser locale, timezone, viewport, scale, media preferences, Playwright version, platform, and image digest are explicit. No host font or remote font request participates in canonical pixels.

### `src/scripts/merge-dataset.ts`
*   **Execution**: `npm run merge:dataset`
*   **Function**: Builds the union dataset at `out/dataset/` from every non-isolated spec's manifest-backed snapshot, in `unionOrder` precedence (see *Specs and the Union Dataset*). Deduplicates exercises across standards per (split, view) by task fingerprint — keeping question and solution together, since they are independent draws of one exercise — and excludes from validation any mathematical content already merged into train. Target associations from duplicate exercises are attached to the retained operational row only when the task fingerprint matches. The released `metadata.jsonl` projects each retained internal row to `file_name`, `labels`, and `solution`, so this extra provenance does not widen the public training schema. Reports each standard's offered / merged / duplicate counts, which is the delta a newly added standard actually contributes. Requires every union spec to have been generated first; the public union is deliberately materialized and replaced wholesale in one linear release operation.

### `src/scripts/generate-coverage-report.ts`
*   **Execution**: `npm run report:coverage -- --spec=<spec_module|union>`
*   **Function**: Reads the selected logical snapshot once and outputs a markdown report detailing absolute frequencies of individual labels and unique label combinations. Standard reports live at `out/reports/dataset-<spec>/coverage-report.md`, outside the atomic pointer. `--spec=union` analyzes the materialized release union and writes `out/dataset/coverage-report.md` for publication.

### `src/scripts/validate-dataset.ts`

Ontology label text uses `edugraph-ts`'s `involvementStatement` helper. Each prompt retains the
exact label identifier and supplies a readable involvement statement with the definition and
optional supporting comment. Comments are appended directly (`commentPrefix: ''`) because they
can explain boundaries as well as give examples. The complete statement participates in both
the VQA context hash and the graph's ontology-definition hash: label, definition, or comment
changes invalidate judgments without changing image identity. After adopting this machinery,
rebuild each dataset graph with `generate:dataset -- --spec=<module> --rebuild-graph` before VQA.

*   **Execution**: live mode: `npm run validate:dataset -- --spec=<spec_module> [--generator=X] [--view=Y] [--rebuild-graph] [--force|--retry-failed] [--concurrency=<positive_integer>] [--log-prompts] [--report-only] [--report=<path>]`; strict audit: `npm run audit:dataset -- --spec=<spec_module>`; the same audit as a diagnostic whose findings do not change the exit code: `npm run audit:dataset:report -- --spec=<spec_module>`
*   **Dataset selection**: every script that reads a dataset takes `--spec=<module>` and nothing else, resolved by `resolveDatasetDir` in `src/lib/dataset-paths.ts` (`--spec=<module>` → `out/dataset-<module>/`). The reserved `--spec=union` addresses the merged `out/dataset/`, and is accepted only by `report:coverage` — validation and churn are per standard, and reject it with an explanation. `--spec` is required; there is no default.
*   **Function**: An automated Visual QA pipeline. Normal mode uses the Gemini API via `src/lib/vqa-evaluator.ts` to analyze canonical Q/A image pairs against exactly two visual contracts: the central view checklist and the selected leaf view's required checklist. The evaluator role is authored in `src/validation/vqa/system-instruction.md`; response-schema and pass/fail semantics live in `src/lib/vqa-policy.ts`. The user content contains only the mode, ontology labels, a generic `## View-specific checklist` heading with the heading-free leaf criteria, and the global checklist under its own H2. Validation runs against the selected standard. Normal mode rejects native renderer identities so a Windows or host-specific render cannot enter the committed cache.
*   **Freshness gate**: Before inspecting or spending API calls on VQA, validation compares graph inputs and edges for the selected pairs, checks their metadata counts, and rejects removed pairs, dataset rows that no current pair claims, and current pairs with zero rows. With `--generator` or `--view`, a deleted module is selected by the path its `spec.ts` edge recorded in the persisted graph. The graph records content/task fingerprints, authored source and ontology inputs, immutable shard image identities, and VQA cache keys. A proven-clean unscoped development run reuses the persisted graph through the file-to-node observation and checks counts from the current snapshot. Other runs reconstruct the graph with canonical renderer identity and report the first causal stale path. A missing manifest, incomplete graph, old schema, or old planner epoch fails freshness. An ambiguous observation forces reconstruction. Strict audit and explicit `--rebuild-graph` always reconstruct the complete graph, then the audit separately reads every live image once and verifies its stored byte digest.
*   **Splits**: **Both `train` and `validation` are validated.** Validation images ship in the released dataset and are subject to the same checklists, so exempting them would let unchecked images reach consumers. Images are located by reading the split back out of the `sample_key` (`SPLIT_DIRS` in `src/lib/generation.ts`) — `file_name` is relative to its split root and does not encode the split, so **the same tuple's train and validation images share a filename**; every human-facing path is qualified with its split. The report breaks results down per split.
*   **Caching**: Evaluation results remain stored in `cache/vqa-validation/<dataset>/<module>.jsonl`, but cache validity is owned by the dependency graph. Every `vqa:<sample_key>` node carries the exact established key derived from image bytes and authored validation context, and depends directly on its image, `validation-policy:vqa`, applicable checklist sources, claimed ontology entities, and their definitions. Validation lookup, strict expected-set audit, pruning, and reporting all consume that graph key; the JSONL cache is output storage, not a second invalidation system. The validation context combines the applicable checklist hash with the sorted ontology labels and their definitions. Checklist hashing and submitted checklist text both normalize CRLF to LF, so Windows and Linux checkouts share the same identity and prompt. Other whitespace, lone carriage returns and wording are preserved; prompt assembly retains its existing outer trimming. This normalization applies to both file reads and prepared checklist contents, not to the system instruction or its policy hash. The validation-policy node hashes the dedicated system-prompt text. Checklists, definitions, labels, images, and the system prompt therefore invalidate affected records automatically. Response-schema code, pass/fail implementation, model selection, and validation-pipeline code are machinery rather than authored graph inputs. The engineer or agent requests authoritative reconstruction with `--rebuild-graph` when such machinery can alter graph construction. `--force` remains independent: it requests new Gemini judgments for selected samples even when their graph keys are unchanged. Each cache entry also records the component hashes and the sample's full identity (`sample_key`, `attempt`, `seed`, …) for debugging and churn analysis. Failures in every generated timestamped report include a ready-to-run `test:sample` command.
*   **Single-pass validation state**: Every graph construction derives each expected cache key directly from immutable image identity and the authored validation context; operation-local memoization shares checklist and label-definition work across samples with the same context. A proven-clean development observation skips graph construction entirely. After freshness succeeds, validation loads one `VqaCacheManager` per generator and resolves full prompts only for live cache misses or forced evaluations; an invariant verifies that the resolved prompt context reproduces the graph key exactly. PNG bytes are opened only for those evaluations or the independent full-integrity audit. Pruning, classification, live updates, normalization, and reporting reuse the graph-owned identities. Audit reads each physical cache file and each live image once. Structured counters separate graph-key derivation, VQA miss bytes, and dataset-integrity bytes.
*   **Two-stage evaluation**: Fresh evaluations use `gemini-3.8-flash` with explicit `thinkingLevel: LOW`. A semantic failure under the existing pass policy triggers exactly one independent `HIGH` request, the maximum supported thinking level. Both requests use identical pixels, prompts, and schema; HIGH receives no previous verdict. Its complete evaluation becomes the final decision, even if it rejects different checks. Uncertain labels continue to pass and remain visible in reports. No output-token cap or numerical thinking budget is imposed. Each cache record's optional `review` stores the LOW/HIGH judgments, requested model and thinking levels, served model version, available usage, timing, and a hash binding the exact request inputs/settings. Historical cache records are accepted without invented stage provenance. Strict audit rejects inconsistent stage histories or effective verdicts.
*   **Retry and recovery**: `--retry-failed` starts a fresh LOW/HIGH sequence for completed failed cache records, reuses passing records, and also evaluates missing records. LOW failures are appended to the cache before HIGH starts. Normal runs resume unfinished HIGH reviews only when their exact request hash still matches; changed inputs/settings start at LOW. Completed HIGH failures remain cached until an explicit retry or force. API and malformed-response errors are separate from semantic rejection, preserve any successful stage, and do not stop other samples. The SDK is bounded to three transport attempts per request and a four-minute timeout; these transport retries do not create extra semantic review stages. At the end, cache files are normalized and errors are included in the report and exit status. After an interruption, rerun without `--force` to retain completed work. `--force` starts fresh for every selected sample.
*   **Request concurrency**: Live validation uses up to three concurrent samples by default, with each sample's LOW and HIGH requests sequential. `--concurrency=<positive_integer>` lowers or raises that bound to fit provider rate limits. `--log-prompts` always uses one sample at a time so the diagnostic output stays readable. Neither setting affects cache keys or evaluator behavior.
*   **Prompt diagnostics**: `--log-prompts` prints the system instruction, user prompt, and image path immediately before every live request. The flag does not affect cache keys or evaluator behavior.
*   **Gate semantics**: Normal validation updates cache records and reports; it exits non-zero for failing or uncached selected samples. Strict `--audit` is full-dataset-only, read-only, and never calls Gemini: it requires both splits, canonical renderer identities, exact metadata/image correspondence, and an exact set of passing cache keys. Missing, failing, stale, duplicate, malformed, orphaned, or obsolete-module records fail the audit. `--report-only` is the explicit diagnostic escape hatch.
*   **Report paths**: Every normal validation writes a new immutable report under `temp/validation-reports/dataset-<spec>/`. Names contain an ISO timestamp and the scope, such as `<timestamp>__full.md` or `<timestamp>__generator=<generator-id>__view=<view-id>.md`. Reports survive dataset regeneration because they are outside transactional `out/`; the command prints the exact path. `--report=<path>` remains an explicit override. Strict audit writes no report.
*   **Pruning**: Normal validation auto-prunes stale entries and obsolete module files only when the run covers the whole dataset. A run narrowed by `--generator`/`--view`, or one against a dataset generated with `--training-only`, skips pruning and says so. Strict audit never prunes; stale state is a release-blocking finding.

### `src/scripts/audit-dataset-images.ts`
*   **Execution**: `npm run audit:images -- --spec=<spec_module|union>`
*   **Function**: Runs the image byte audit independently of VQA, without API calls or cache changes. Standard datasets use their current logical snapshot and verify recorded image integrity; the merged union uses its compact public metadata and materialized PNGs. Every duplicate group is reported with its annotations. Conflicts, split leakage, unreadable files, malformed metadata, and empty datasets exit non-zero. The same checks run automatically in strict `audit:dataset` and `merge:dataset`, covering both source-standard and final release artifacts.

### `src/scripts/report-cache-churn.ts`
*   **Execution**: `npm run report:churn -- --spec=<spec_module> [--ref=<git-ref>]`
*   **Function**: Compares the working-tree VQA cache against a git ref (default `HEAD`) by joining entries on their `sample_key`. Reports identities whose image hash changed, classified as *render/code change* (same seed and attempt), *attempt shift* (collision elsewhere or generator behavior change), or *seed scheme change* (should never happen). **Run this after every regeneration**: churn in samples your change should not have affected is a determinism regression.

### `src/scripts/report-splits.ts`
*   **Execution**: `npm run report:splits -- --spec=<spec_module>`
*   **Function**: Audits the train/validation split of a generated standard dataset, using `src/lib/split-report.ts`. Reports **cross-split leakage** (validation mathematical content already present in train for the same view), **within-split redundancy** (one view's configured task shown by two different exercises — a question and its own solution sharing a task is the documented small-space fallback, not redundancy), the **realized val ratio** against the allocator's target, and **per-view / per-label validation coverage**. Leakage and redundancy exit non-zero: they make validation metrics optimistic rather than merely thin. Coverage gaps are warnings, since a view whose content space is too small to split legitimately yields no validation sample. Run it after every standard regeneration — nothing else asserts these properties. The compact released union is not accepted; its source standards are audited before merge, while the merge enforces cross-standard train/validation exclusion.

### `src/scripts/prune-stores.ts`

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

### `src/scripts/prune-temp.ts`
*   **Execution**: `npm run prune:temp -- [--days=14] [--apply] [--json]`
*   **Function**: Age-based cleanup of scratch output. It looks at the top-level entries of `temp/` and `src/temp/` and lists an entry when the newest modification or creation time anywhere inside it is older than `--days`. Creation time counts so that a fresh copy with an old timestamp is kept. The default is a read-only preview that ends with the command to apply. `--apply` deletes the listed entries, after checking each one again; `--json` prints every entry with its status and reason. Harness caches, state and fixed test fixture roots are protected by name in `PROTECTED_TEMP_ENTRIES` (`src/lib/temp-retention.ts`); add a name there when code starts to keep something under `temp/`. An entry that contains a `.git` is protected too, because it is a clone or a worktree and may hold work; a bare clone has no `.git` entry and is not recognised. Links and junctions are never followed. A deletion that fails is reported, the rest continues, and the command exits non-zero.

### `src/scripts/test-sample.ts`
*   **Execution**: `npm run test:sample -- --sample="<sample_key>" --spec=<spec_module> [--no-render] [--no-validate]`
*   **Function**: Replays one exact sample draw from its identity, renders it natively to `out/retest/` (requires `npm run dev`), and compares the image hash against the committed VQA cache. Native replays never update the cache: perform cache-producing VQA by generating the relevant scope canonically and running `validate:dataset`. Pass `--no-validate` to suppress the live-validation check entirely, or `--no-render` to skip image rendering.

### `src/scripts/test-target.ts`
*   **Execution**: `npm run test:target -- --target=<target.id_or_prefix> --spec=<spec_module> [--raw] [--render] [--validate]`
*   **Function**: Inspects one production-normalized competency target end to end: supports full or prefix target IDs, which `(generator, view)` tuples it matches (with reasons for rejected pairs), the exact samples the pipeline would produce (keys, seeds, attempts, fingerprints, data), how they relate to the committed VQA cache, and — with `--render` — native debug images in `out/target-test/`. Pass `--raw` to select from source definitions before overlap deduplication. Cache-producing VQA uses canonical scoped generation plus `validate:dataset`, not the native `--validate` path.

### `src/scripts/show-matching-stats.ts`
*   **Execution**: `npm run show:matching -- --spec=<spec_module> [--raw]`
*   **Function**: Prints the matched `(generator, view)` pairs for the same normalized and deduplicated targets used by production generation. Every semantic match is reported; a cheap sample probe is shown as a separate success/failure status and never removes the tuple. Pass `--raw` to inspect every source target definition before overlap deduplication. Production `matchTargets` uses capability postings and returns only matches. This diagnostic command explicitly uses `diagnoseTargetMatches`, which traverses every type-compatible pair so it can also report rejection reasons; the potentially target/pair-sized rejection output never burdens production matching.

### `src/scripts/report-matching-diff.ts`
*   **Execution**: First capture a baseline with `npm run report:matching-diff -- --spec=<spec_module> --plan=<plan_name> --capture-before`; after target edits, rerun without `--capture-before`.
*   **Function**: Stores matching snapshots under `temp/spec-plans/<spec>/<plan>/` and writes `matching-diff.md` listing added/removed targets, moves between `implementationTodo` and active `spec`, and semantic generator-view pairs. Snapshots include production-normalized active targets plus implementation TODOs, so unsupported proposals remain visible. Baselines are protected from accidental replacement unless `--force` is explicit. The report is advisory, but target-spec review must account for every disposition and pair change.

### `src/scripts/analyze-target-distinctness.ts`
*   **Execution**: `npm run analyze:target-distinctness -- --spec=<spec_module> [--plan=<plan_name>]`
*   **Function**: Compares raw active and implementation-TODO definitions and reports identical permutation sets, containment, overlap, and definitions whose nearest permutations differ by only one ontology label. It also shows labels that stably discriminate one definition from the other. With `--plan`, writes `target-distinctness.md` beside the matching snapshots; without it, prints Markdown. This is an advisory review aid, not a validation gate.

### `src/scripts/show-implementation-todos.ts`
*   **Execution**: `npm run show:imp-todos -- [--spec=<spec_module>]`
*   **Function**: Inspects `implementationTodos` across target spec files. Lists each authored implementation definition, its `reuse`/`expand`/`new` generator and view roles, and the referenced target definitions.

### `src/scripts/show-ontology-todos.ts`
*   **Execution**: `npm run show:ont-todos -- [--spec=<spec_module>]`
*   **Function**: Inspects `ontologyTodos` across target spec files. Groups missing ontological concepts, listing standard IDs, missing labels, and detailed descriptions.

### `src/scripts/check-all.ts`
*   **Execution**: `npm run check [-- --spec=<spec_module>]`
*   **Function**: Runs seven checks covering TypeScript, generator and view specs, label usage, documentation references, competency standard specs, dataset split integrity, and strict annotation dependencies. The `--spec` option selects target spec modules. The default checks all available modules. Split and annotation audits run only when a selected spec has a generated dataset.
*   **Execution model**: TypeScript and documentation validation run in separate child processes. The docs process handles network responses while the main process works on catalogs. The other five checks run together in the main process. They reuse imported specifications and model catalogs, and the dataset checks share one pinned snapshot per spec. Step reports print in order, including each documentation warning at its original place in the report. The final failure summary names every failed step. The catalog loader emits import warnings as they occur.
*   **CLI configuration**: The npm CLI scripts use `vite.node.config.js` with the `src` root and a separate cache in `temp/vite-node/`. Development, rendering, builds, and Vitest use `vite.config.js` for their browser and test configuration. Use `npx vite-node -c vite.node.config.js` when invoking a CLI entry directly.

### `src/scripts/check-affected.ts`
*   **Execution**: `npm run check:affected [-- --base=<git-ref>] [--files=<comma-separated-paths>] [--plan-only] [--rebuild-graph]`; use `--full` to delegate explicitly to `npm run check`. `--rebuild-graph` makes the standards check match afresh instead of reusing the persisted dataset graph; pass it after a change to matching machinery.
*   **Function**: The development delta gate. It combines committed changes from `--base`, working-tree changes, and untracked files; maps each changed root to type checking, Vitest's related-test graph, scoped implementation contracts, generator/view specs, label checks, documentation, scoped generator coverage, and affected production specs; and prints every causal file before executing. A changed `generator.ts` gets fresh related-test coverage. Its declared `ProblemGenerator<T>` output is compared with the Git baseline: a changed or unparseable contract schedules pair and active-standard checks, while a proven implementation-only edit keeps the cheap route. Implementation source checks are scoped to changed files and their module owners. Package and lock changes run the entire isolated test suite and trigger matching/label checks and all production specs; dataset generation independently detects exact ontology provenance and reconstructs the graph. The explorer-only canonical standards tree does not trigger dataset validation. All affected production specs are validated in one process against one cached catalog. A requested full check is never an implicit fallback.
*   **Vite configuration**: A change to `vite.node.config.js` schedules generator and view spec checks, label checks, documentation checks, and production standard validation. A change to `vite.config.js` runs the entire isolated test suite because the config governs test discovery and execution. A change to `package.json` or `package-lock.json` does the same, because an installed dependency such as Vitest, React or the `edugraph-ts` ontology can reach any test without an import edge Vitest can follow. `FULL_TEST_SUITE_FILES` in `src/lib/development-plan.ts` lists these files.
*   **Path-referenced tests**: Vitest's related-test graph follows imports only, so it misses tests that use a file by path, such as a spawned script, a fixture, a golden snapshot or a spec loaded by path. Before planning, the command scans every test for quoted repository paths, either from the root (`src/...`) or relative to the test (`./`, `../`), and ignores import and mock specifiers. A changed file then selects every test that names it, listed in `test_files` with a `test:<path>` reason. This applies to non-source files too: a change to `src/lib/fixtures/dataset-manifest.graph.json` alone runs `dataset-manifest.test.ts`. Changing either annotation audit entry file also selects the audit command integration test explicitly. The scan covers about 1,100 tests in about 0.2 s. The gate passes `--update=none` to Vitest, so it never writes snapshots: a missing or deleted golden fails instead of being recreated.

### `src/scripts/update-standards-source.ts`
*   **Execution**: `npm run update:standards-source -- --revision=<40-character-sha> [--source-dir=<path>] [--apply]`.
*   **Function**: Fetches only the named immutable CCSS revision (or reads an explicit offline source directory), converts its raw standards and domain groups into the explorer's canonical format, and compares the result with `public/coverage/ccss-tree.json` by stable standard ID and tree digest. The default is a read-only report with linear work counters. `--apply` atomically replaces the tracked canonical tree. The raw source, its revision, and its transport metadata are updater inputs only; routine generation, validation, and coverage never consume them.

### `src/scripts/validate-docs.ts`
*   **Execution**: `npm run check:docs`
*   **Function**: Validates the wiring of the reference library in [`docs/`](docs/README.md) using `src/lib/docs-validator.ts`. Errors on: a cited rule ID that no reference defines, a rule ID defined twice, a link or anchor that does not resolve, a reference to a missing `docs/` file, a `DOCS.md § n` citation for a section that no longer exists, and a reference file without an `## Audit` section (the review skills navigate to it by heading). Warns on: a rule missing from its own file's Audit section, a reference file not linked from the index, and machine-specific `file://` links.
*   **Discovery and roles**: `src/lib/docs-discovery.ts` recursively reads Markdown under `docs/` and `.agents/skills/`, including nested plans, historical records, and skill reference documents, plus `DOCS.md`, `AGENTS.md`, and `README.md`. Directory links are not traversed. Only rule references define local rule IDs and require Audit sections; `docs/plan/` documents are plans, `docs/history/` documents are historical records, and the index, root documents, and skills are consumers. Every role is checked for local links, anchors, and rule citations. The standalone, full, and CI checks share the same validation function. Affected checks schedule it for any discovered Markdown path or changes to its validator, discovery, runner, or entry point.
*   **Agent permission list**: `.agents/config.json` pre-approves every npm script for coding agents, including the ones that delete or rewrite files. The gate fails when the list and `package.json` diverge: an entry for a script that no longer exists, a script without an entry, or a duplicate. Each error names the entry to add or remove. Only entries of the form `command(npm run <script>)` are checked; `src/lib/agent-permissions.ts` owns the comparison. Affected checks schedule the gate for a change to either file.
*   **External documents**: HTTP(S) links to Markdown files are fetched once per document per run, with a five-second timeout. GitHub `blob` links use the raw document at the linked revision. Fetch failures and missing headings produce warnings, not validation errors. Remote content is not traversed recursively or imported into the local rule catalog; other external URL formats are left unchecked. URL paths are never interpreted as local `docs/` references, and no sibling checkout is needed.

### `src/scripts/validate-generator-view-specs.ts`
*   **Execution**: `npm run check:generator-view-specs`
*   **Function**: Enforces the static generator/view contracts from [docs/spec-general.md](docs/spec-general.md), [docs/spec-generator.md](docs/spec-generator.md), and [docs/spec-view.md](docs/spec-view.md). It rejects redundant or overlapping positive declarations, incorrectly placed deduction operators, inline or prematurely executed resolvers, generator-owned Abilities, cross-pair schema parameter duplication, Abilities in `rejectTargetLabels`, unsupported pair-level `requireTargetLabels`, and contradictory required/rejected declarations. It also checks every leaf's file/export inventory and implementation source boundaries; dynamic source forms that cannot be proven receive review warnings. Label-bearing mechanisms are dimension-neutral; semantic ownership rules determine which declarations are valid. Output goes to the console; redirect it to `temp/` if you need to keep it.
*   **Shared ownership gate**: `spec-ownership.ts` supplies the same deterministic D4 diagnostics to this command and the architecture audit. It checks every module's invariant and schema declarations, including unmatched modules, and all four declaration combinations on every pair admitted by the existing compatible-pair index. Equality and specialization overlap apply across dimensions; structural relations and related schema alternatives alone are not conflicts. Each issue has a stable code and identity, rule IDs, full ontology IRIs, and exact module/declaration/parameter references. Referenced ancestry and per-module indexes are reused during the operation, with work counters covering declarations, ancestry, pair edges, and findings. The command and `npm run check` share `validateSpecs` from `generator-view-spec-validation.ts`. Schema export discovery shares the model catalog's naming convention, including numeric module names. Affected checks invoke the standalone command. Changes to the shared validator, discovery helper, or command implementation schedule the relevant gates.

*   **Shared applicability gate**: `spec-contracts.ts` supplies D5 diagnostics to the command and architecture audit. It groups the same compatible-pair index by view and reuses each pair's supported-label closure. Contradiction checks test whether a requirement equals or specializes a rejected label; they return both full IRIs with `SPEC-V3`/`SPEC-V7` references. Missing compatible generators, missing pair support, and Ability rejections remain failures even for views with no current matching target. Work counters record declaration, pair, rejection, and support lookups. Full, affected, and CI checks use this same gate.

### `src/scripts/check-labels.ts`
*   **Execution**: `npm run check:labels`
*   **Function**: The label usage check, which also runs as a step of `npm run check` and of `npm run check:affected`. For every generator and view leaf it collects the `Area.`, `Scope.` and `Ability.` references in `generator.ts` or `view.tsx`. It fails for each referenced label that no label in the module's own `spec.ts` satisfies, counting `generalLabels` and schema labels. It prints the offending references as JSON, or `ALL GOOD`.

### `src/scripts/validate-implementation-contracts.ts`
*   **Execution**: `npx vite-node -c vite.node.config.js src/scripts/validate-implementation-contracts.ts [--files=<comma-separated-paths>]`; normally run through `npm run check` or `npm run check:affected`.
*   **Function**: Checks implementation code and reachable local helpers for raw label reads, spec-driven task decisions, generator-authored annotations, and known unseeded entropy APIs. With changed files, direct entry edits scan only their modules; shared-helper edits resolve affected owners through the source graph. Nonempty generator schemas are checked for entry validation, with unproven ordering reported for review. The full spec gate also runs these checks and separately validates file/export inventory, view payload mappings, and checklist form.

### `src/scripts/audit-label-architecture.ts`
*   **Execution**: `npm run audit:label-architecture -- --spec=<module> [--output-dir=<path>] [--strict]`
*   **Function**: Writes deterministic `audit.md` and `audit.json` reports containing target dimension cardinalities, every matched target-label provider down to `generalLabels` versus schema parameter, schema dimensions, Ability-parameterization signals, positive cross-role overlaps, raw-label implementation access, learner-action payload-field candidates, applicability/boundary declarations, view-owned Areas, and the exact production tuples affected by each finding. Default output is `temp/label-architecture/<spec>/`. The default is a review report; `--strict` makes every finding classified as a violation fail the command.
*   **Graph reuse**: The audit loads current model catalogs because the dependency graph deliberately stores capability hashes rather than raw declaration metadata. If every current target, generator, view, matching-policy hash, target-label posting, and compatible pair agrees with the generated dataset graph, it reuses the graph's successful match tuples. Otherwise it performs one fresh indexed match. The shared model-source index discovers imported implementation closures; the same syntax-aware implementation scanner used by the gate analyzes those files. Learner-action payload-field names remain review signals, not proof of a violation. Ontology resolution in `withConfig` remains infrastructure rather than an implementation finding. Structured work counters and synthetic growth tests cover the linear tuple-index, capability-closure, provenance, overlap, import-graph, and source-read paths. No graph-schema change or dataset invalidation is required.
*   **Ownership findings**: D4 findings embed the shared `ownership` diagnostic and point to the relevant spec files. They include invariant redundancy and schema/invariant overlap within either role as well as generator Abilities and cross-role conflicts. Reusing matched tuples affects provenance reporting only; it never skips declaration checks or restricts ownership validation to currently matched targets. Existing semantic review items and heuristic signals retain their classifications.

*   **Applicability findings**: D5 findings embed the shared `applicability` diagnostic, identify the view spec, and include pair references for missing support. Graph reuse does not suppress contradictory or unsupported declarations. Reviews of whether preconditions are appropriate and exclusion boundaries are complete remain advisory.

*   **Payload compatibility**: the shared parsed type graph expands explicit aliases and nested
    named unions once. Both direct and indexed matching require every generator member to be
    accepted by the view. Missing/unrecognized mappings fail the module inventory and cannot
    match; target requirements do not narrow output types. Compatible-type postings are cached,
    rather than comparing every generator with every view. A matching-policy epoch change
    invalidates persisted matching; rebuild the generation graph after adopting this machinery.

### `src/scripts/audit-scope-completeness.ts`
*   **Execution**: `npm run audit:scope-completeness -- --spec=<module> [--output-dir=<path>]`
*   **Function**: Writes a deterministic review inventory, `inventory.md` and `inventory.json`, to `temp/scope-completeness/<spec>/` by default. It resolves one seeded configuration per matched tuple, so it is an inventory and not an exhaustive proof. It lists Scopes that share a resolved schema value with other labels but are absent from the pair's resolved labels, resolved Scopes the target does not require, and resolved Scopes that are more specific than the target's. It reuses the match tuples of the generated dataset graph when they agree with the current catalogs, and otherwise matches once. Findings are for review and never fail the command.

### `src/scripts/audit-label-dependencies.ts`

* **Execution**: `npm run audit:label-dependencies -- --spec=<module> [--strict] [--max-selections=<1..4096>] [--output-dir=temp/<directory>]`.
  The npm command and direct `vite-node` entry accept the same flags. `check` calls the audit runner with the selected spec and strict enforcement.
* **Function**: Writes deterministic `audit.json` and `audit.md` under
  `temp/label-dependencies/<module>/`. The repo-local graph in `src/validation/label-dependencies.ts`
  declares facet obligations. Its pure evaluator applies completeness checks only when at least
  one resolved Area belongs to Arithmetic or Intuitive Mathematics and every resolved Area belongs
  to those roots or Formal Mathematics. `anyAreasWithin` and `allAreasWithin` declare the two
  conditions; shared ancestry qualifies and purely formal contexts do not activate completeness.
  Label-family triggers then check required annotation groups. Explicit incompatible claims and
  final-set defects are checked in every domain. These checks use annotations and ontology membership only.
* **Subjects**: Fresh matching supplies authoritative generation plans. The audit enumerates
  complete assignments from retained correlated groups and independent domains, bounded per
  tuple; an oversized space is explicitly uninspected. Stored rows are read through the logical
  dataset snapshot in both splits. Every eligible stored annotation set is checked. Targets remain partial requests.
  Range completeness checks assess label presence only and never calculate replacement bounds.
  Algebra exemptions suppress required range/sign/zero coverage without rejecting supplied claims.
* **Configuration inference**: Report schema version 4 retains `declaredLabels` and records
  `annotationResolution` separately from label-assignment enumeration. Reviewed singleton
  resolver contracts allow exhaustive evaluation of actual inferred outputs. Unknown complete
  configurations remain pending, retain their declaration findings and block source readiness;
  `produces` alone closes nothing. Runtime sampling and scope inventories are not exhaustive
  proof. Stored rows are assessed as persisted, without applying current source inference.
  Both planned and direct resolution run owner inference before generation; replay recomputes
  outputs, and artifact identities include inference source and output ontology dependencies.
  After this pipeline machinery changes, use `--rebuild-graph` at source readiness before VQA.
* **Provenance**: The audit checks row/sample-key identity and recovers the complete resolved
  Area conjunction from the recorded generation selection. It never reconstructs mathematical
  payloads or executes generators. Reports retain target associations and bind policy identity
  to the graph, evaluator, and ontology. Nonexhaustive subtype selectors, such as unit/nonunit
  fractions and the currently cataloged decimal precisions, are outside the graph's requirements.
* **Enforcement**: The default command remains report-only. `--strict` uses the versioned
  annotation policy and adds an enforcement summary to both reports. Missing non-range
  dependencies fail for eligible finalized samples. Supplied contradictions and noncanonical sets fail in every domain,
  as do invalid contexts, structural row/contract failures, missing snapshots, and incomplete
  selection enumeration. Admitted-selection omissions remain advisory in the static report;
  strict completeness applies to actual artifact annotations. Selection conflicts and invalid
  contexts fail. Missing range coverage remains report-only; invalid supplied range claims are not exempt.
  Enforcement schema version 3 reports `activeLensIds` per subject and `lens_policy_hash`.
* **Area provenance**: Operational rows record `resolved_areas` as the sorted unique full IRIs of explicit resolved Area claims, before final projection. Stored inspection validates this context against the recorded plan and final annotations. Legacy rows fall back to plan selections and final Areas; their old format cannot recover a removed inferred Area. The accepted migration baseline contains no such case. Published training rows and replay receipts are unchanged.
* **Shared gates**: Generation checks resolved annotations before retries, fallback, or
  deduplicated reuse can hide a contract failure. Shared standards checks enumerate selections
  without inspecting payloads. Repository checks audit generated snapshots. Dataset validation
  applies the gate before cached or live VQA, using the same immutable snapshot. Union merge
  validates every source snapshot before replacing the existing union and retains those same
  snapshots through publication. Reports write only under `temp/`; the audit performs no
  rendering or VQA calls. The design decisions are in the [dependency history](docs/history/008-label-dependencies.md).

### `src/scripts/validate-standards-spec.ts`
*   **Execution**: `npm run check:standards-spec -- --spec=<module>[,<module>...]`
*   **Shared contracts**: `standards-validation.ts` is called by dedicated, full and affected checks,
    including CI. It checks active label eligibility and Area/Ability cardinality, implementation-TODO
    label eligibility, TODO structure, and active target matching.
    TODOs and beyond-scope exports do not enter the match-coverage set. Existing equivalences remain unchanged.
*   **Delta matching**: `--affected` uses `matchTargetsDelta` with the persisted dataset graph only
    when its schema, epoch, completeness and pinned ontology provenance agree. Missing baselines and
    changed provenance use fresh matching; `--rebuild-graph` explicitly bypasses reuse after machinery
    changes. Full and CI checks always match afresh. Checks never publish a new graph or validation cache.
    Declaration checks remain complete within the selected catalogs/specs.
*   **Eligibility dependency**: the existing ontology entity identity now includes its complete
    constituent-child summary from `edugraph-ts/generated`'s shared `bundledContext.inspectLabel`.
    `label-contracts.ts` uses that same API for known/eligible label checks; it only adds dataset
    diagnostics and cardinality policy. Semantic snapshots read definitions, dimensions and relations
    through the context and the exported relation IRIs, without rebuilding ontology semantics.
    Child additions, removals and reparenting therefore invalidate parent users through the existing reverse graph,
    including when the child itself is unused. Rebuild the generation graph once after adopting this
    machinery change. Resolved draws are checked before rendering and duplicate-target association;
    annotation contract failures abort generation instead of being swallowed as retry failures.
*   **Function**: Validates one or more competency target standard specs using one shared generator/view catalog. All checks always run: target ID uniqueness (the sole gatekeeper — `loadTargets` itself is permissive), label set normalization, intra-target permutation uniqueness, definition distinctness, and inverse matching coverage — every normalized active target must have at least one semantically compatible generator/view path. No two target definitions may define an identical *set* of permutations, since such definitions are indistinguishable by the ontology. Definitions that merely *overlap* in some permutations are legitimate (overlapping competency claims); overlapping permutations are deduplicated to one representative target and reported as warnings, not errors.

### Type Checking (`npm run check:types`)
*   **Execution**: `npm run check:types` (or `npx tsc --noEmit`)
*   **Function**: Runs the TypeScript compiler in non-emitting incremental mode to find and report type errors across all generators, renderers, scripts, schemas, and test suites. Reusable state is written only under ignored `temp/typescript/`; a clean CI/release checkout still performs the complete linear check.

## 4. Module Structure & Authoring Rules

Adding content means creating two interconnected directories: a **Generator** (abstract
math, `src/generators/`) and a **View** (visual renderer, `src/visuals/views/`). Both are
organized into a 1-level category sub-directory structure:
`src/generators/<category>/<generator>` and
`src/visuals/views/<category>/<view>`.

The rules for authoring each file live in the reference library under
[`docs/`](docs/README.md), which is their single source of truth. Every rule carries a
stable ID — `SPEC-3`, `CHK-V6`, `IMPL-G2` — so skills and reviews cite one rule rather than
a section number.

| Artifact                    | Shared rules                                                | Generator                                                       | View                                                  |
|-----------------------------|-------------------------------------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| `spec.ts`                   | [spec-general.md](docs/spec-general.md)                     | [spec-generator.md](docs/spec-generator.md)                     | [spec-view.md](docs/spec-view.md)                     |
| `checklist.md`              | —                                                           | —                                                               | [checklist-view.md](docs/checklist-view.md)           |
| `generator.ts` / `view.tsx` | [implementation-general.md](docs/implementation-general.md) | [implementation-generator.md](docs/implementation-generator.md) | [implementation-view.md](docs/implementation-view.md) |

Competency target specs under `src/spec/` follow [target-spec.md](docs/target-spec.md).

## 5. How to Enrich the Dataset (Step-by-Step Guide)

To add a new mathematical concept or visual style to the dataset, follow this step-by-step workflow:

### Step 1: Define the Pedagogy
Declare target specifications in the appropriate target file under `src/spec/<module>/`, building permutations with `DatasetPermutationBuilder`.

The export contract, content-hash id semantics, gap dispositions, rule against stretching labels, and requirement that every active label have observable classification evidence (`TSPEC-13`) are specified in [docs/target-spec.md](docs/target-spec.md).

### Step 2: Analyze Matchings
Run `npm run show:matching -- --spec=<spec_module>` to inspect the complete matched-pair set. Confirm both that the intended path exists and that every additional pair is a genuine realization. Use `--raw` only when tracing an overlapping source definition that production deduplicates.

### Step 3: Decide Next Steps
- **Case A: Both Match (100% Match):** If the intended generator-view path matches and every additional match is genuine, the dataset pipeline can generate the target without a new module.
- **Case B: No Matching Generator:** Add a generator capability by extending a coherent existing module or creating a new module according to `IMPL-7`.
- **Case C: No Matching View:** Add a view capability by extending a coherent existing task or creating a new leaf according to `SPEC-V6` and `IMPL-7`.
- **Case D: Matches Exist but Lack Capabilities:** Extend `generalLabels` or a schema only when the module can truthfully support the capability with a surgical change. Otherwise, add the missing role rather than broadening an unrelated contract.

### Step 4: Scaffolding (If Needed)
Follow `IMPL-6` and `IMPL-7` in [docs/implementation-general.md](docs/implementation-general.md). Reuse or extend a module only while its task family, payload boundary, and implementation remain coherent; scaffold a separate role when those boundaries are crossed.

### Step 5: Declaring Capabilities (`spec.ts`)
Create or update the `spec.ts` files for both your generator and visual view, per [docs/spec-generator.md](docs/spec-generator.md) and [docs/spec-view.md](docs/spec-view.md), with the shared rules in [docs/spec-general.md](docs/spec-general.md).

Use [docs/label-architecture.md](docs/label-architecture.md) to assign each target claim and
applicability condition to the correct construct before editing declarations. Then apply the
normative Audit sections of the three spec references; do not infer ownership from a label's
dimension or from an existing match.

### Step 6: Implementation
Implement `generator.ts` per [docs/implementation-generator.md](docs/implementation-generator.md) and `view.tsx` per [docs/implementation-view.md](docs/implementation-view.md).

Use [docs/label-architecture.md](docs/label-architecture.md) for the payload/projection boundary,
then follow the implementation references' Audit sections. If the shared problem contract changes,
adopt both roles under `IMPL-G6` and `IMPL-V8` before treating the change as complete.

The determinism rule that breaks things silently is `IMPL-V6`: every randomized visual decision must derive from `payload.seed`. Known unseeded APIs fail the source check; less obvious entropy still requires review because it can invalidate the VQA cache.

### Step 7: Tests (`generator.test.ts`)
Write unit tests per `IMPL-G5` in [docs/implementation-generator.md](docs/implementation-generator.md), then run `npm run test` to verify.

`npm run test` is the fast development loop and excludes `*.it.test.ts` and `*.it.test.tsx`.
Put tests that traverse complete catalogs, load real standard modules, or exercise end-to-end
module matching in those integration files; run them with `npm run test:integration`.
`check:affected` selects related tests from both tiers. Use `npm run test:all` as the complete
local and CI gate. `npm run test:coverage` also runs the complete suite before checking
generator coverage.

The tier definitions live in `vite.config.js`. Unit mode shares modules between files and
resets the random seed to 42 once per file through `src/test/setup.ts`; the random stream
continues between tests within that file. Files with direct `vi` or `vitest` module-mocking
calls (including dynamic mocks and module resets) are discovered into a separate isolated
project. Keep those calls explicit in the test file so discovery can recognize them, and
restore spies and stubbed globals in cleanup hooks. Integration mode, the complete gate,
coverage and direct Vitest calls retain per-file isolation. To probe file-order dependence,
run `npm run test -- --sequence.shuffle.files --sequence.seed=42`.

### Step 8: Final Verification

Follow the review order in [docs/label-architecture.md](docs/label-architecture.md) when assigning
a failure. The operational gates then run from static contracts to the released artifact:

1. **Source and static truth:** run `npm run check` (or its focused type, generator/view-spec,
   label, and standards-spec checks).
2. **Composition truth:** run `npm run show:matching -- --spec=<spec_module>` and confirm every matched
   generator/view pair is semantically valid. Use `--raw` only for source-definition diagnosis.
3. **Rendered truth:** canonically regenerate and validate the affected real-standard scope.
   Generation proves render totality; VQA proves that the final artifact observably supports
   the complete matched conjunction:
   ```bash
   npm run generate:dataset -- --spec=<spec_module> --generator=X --view=Y
   npm run validate:dataset -- --spec=<spec_module> --generator=X --view=Y
   ```
4. **Dataset integrity:** run `npm run report:churn -- --spec=<spec_module>` and
   `npm run report:splits -- --spec=<spec_module>`. Determinism and split integrity are independent of
   whether individual images look correct.
5. **Complete gate:** before publishing, run full canonical generation and any required live
   validation, then require `audit:dataset`, `report:splits`, and `check` to pass. Build the
   union with `merge:dataset`, generate the release asset index and `label-lenses.json` using
   the candidate tag, and run their validators against the same source revision. Tag creation
   comes only after exact target-to-released-sample coverage and catalog provenance pass.

## 6. Efficient Development & Debugging Iteration

The pipeline is built so that a code change only invalidates the samples it actually touches, and every sample can be reproduced in isolation. Use these workflows to keep iteration cheap:

### Debugging one target (new targets, matching issues, cache questions)
```bash
npm run test:target -- --target=<target-id>~<label-hash> --spec=<spec_module> --render
```
Shows the matched tuples, why near-miss pairs were rejected (`unsupported-label` / `rejected-label` with the offending label), the exact sample keys/seeds/data the pipeline would produce, their status in the VQA cache, and (with `--render` and `npm run dev` running) the rendered images in `out/target-test/`.

### Fixing a failed validation
Every failure in the timestamped report printed by `validate:dataset` includes its sample identity and a ready-to-run command:
```bash
npm run test:sample -- --sample="<sample_key>" --spec=<spec> --no-validate
```
Use this native replay to inspect the exact image and payload and compare its hash with the cache. It never updates the cache. After fixing the defect, canonically regenerate the affected real-standard generator/view scope and run scoped `validate:dataset`; that is the cache-producing verification path.

### Checking cache health after a regeneration
```bash
npm run report:churn -- --spec=<spec_module>        # compares working tree vs HEAD
```
The report joins old and new cache entries on `sample_key` and flags identities whose image changed. Expected: churn only in the modules/views you touched. **Churn in unrelated samples is a determinism regression** — the classification (render change vs. attempt shift vs. seed scheme change) tells you where to look.

### Checking split integrity after a regeneration
```bash
npm run report:splits -- --spec=<spec_module>
```
Churn tells you whether the *images* moved; this tells you whether the *split* is still sound. Cross-split leakage and within-split redundancy fail the run — they make validation metrics optimistic. Coverage warnings are informational: a view whose content space is too small to yield a second distinct problem legitimately has no validation sample. Also runs as step 6 of `npm run check` for every spec that has a generated dataset.

### Inner loop and completion gate

The skills that change modules or targets share this procedure. Each skill adds only its own
scope.

**Inner loop.** Run it after each change. Nothing in it runs the full repository check, and
the delta gate runs the whole test suite only when the changed files include `vite.config.js`,
`package.json` or `package-lock.json`.

1. Run the delta gate:
   ```bash
   npm run check:affected -- --base=<start-commit>
   ```
   It derives type checks, related tests from both test tiers, spec, label, documentation and
   coverage checks, and the affected production specs from the changed files. It prints the
   plan with the causal files for every check, then runs it. Without `--base` it compares the
   working tree with `HEAD`: it sees uncommitted and untracked files only, and with nothing
   uncommitted it prints an empty plan and exits successfully without running a check. Record
   `git rev-parse HEAD` before the first edit and pass it as `--base=<git-ref>` whenever work
   is committed along the way. `--plan-only` prints the plan and stops. `--files=a,b` replaces
   Git discovery with an explicit list.
2. While editing one module, rerun only its tests:
   ```bash
   npm run test -- src/generators/<category>/<generator>/ src/visuals/views/<category>/<view>/
   ```
   Many views keep their tests beside the category (`src/visuals/views/<category>/*.test.tsx`),
   not in the leaf. When the leaf filter reports no test files (exit 1), or runs only the
   generator's tests, add those category-level files to the filter or rely on the delta gate,
   which selects them through the import graph.
3. Regenerate, validate and compare the affected real-standard scope:
   ```bash
   npm run generate:dataset -- --spec=<spec_module> --generator=<generator> --view=<view>
   npm run validate:dataset -- --spec=<spec_module> --generator=<generator> --view=<view>
   npm run report:churn -- --spec=<spec_module>
   ```
   Generation rejects an explicit scope that omits affected pairs; `--affected` in place of
   the two filters lets the dependency graph select them. `report:churn` also compares with
   `HEAD` by default; pass `--ref=<git-ref>` once cache records are committed.

**Completion gate.** Run it once when the work is finished, in this order:

```bash
npm run test:all
npm run generate:dataset -- --spec=<spec_module>
npm run validate:dataset -- --spec=<spec_module>
npm run audit:dataset -- --spec=<spec_module>
npm run report:churn -- --spec=<spec_module>
npm run report:splits -- --spec=<spec_module>
npm run check -- --spec=<spec_module>
npm run merge:dataset
```

`test:all` is the complete test run that the inner loop leaves out. Skip `merge:dataset` when
the spec declares `isolated = true` (`TSPEC-10`).

A passing local `npm run check` is not the CI gate. On every push to `main`, the
`Validate Main` workflow runs `npm run build` and `npm run test:all` before
`npm run check -- --spec=ccss`. It then generates a preview coverage projection with
`npm run generate:standards-explorer` and checks it with `npm run validate:coverage`, both
with `--rebuild-graph`.

### Rules that keep invalidation minimal
- **Batch pixel-affecting changes** (view code and shared components) and regenerate once — every regeneration+validation cycle costs LLM calls for all changed images.
- **Checklist edits do not require rendering**: the VQA context hash covers the central checklist plus the selected leaf checklist. Editing the central checklist re-validates every sample; editing one leaf checklist re-validates only that view.
- **Authored VQA context is automatic; evaluator machinery is explicit**: checklist, ontology-definition, label, image, and system-prompt edits change graph keys. Development runs detect changed files in the import closure of the generation and validation scripts and require an explicit full `--rebuild-graph`; the advisory guard does not change artifact keys. Its two limits, and the identity bump or `--reset-graph` they need instead, are listed under development no-op detection. After response-schema, pass/fail, model, or validation-pipeline changes that can alter behavior, the engineer or agent rebuilds the graph explicitly and uses `--force` when the same images require fresh Gemini judgments.
- **All view entropy comes from `payload.seed`** (`IMPL-V6`) — breaking this makes renders order-dependent under the concurrent worker pool and poisons the cache non-deterministically.
- **No timing-dependent pixels** (`IMPL-V7`) — pages are reused across renders, so an animation state or an unloadable async resource makes pixels depend on render order.
- **Pin the Playwright/Chromium version**: cache keys are pixel hashes, so a browser upgrade re-rasterizes everything. Treat browser bumps as deliberate full-invalidation events.
- **Spec edits invalidate only what they change** (`TSPEC-5`) — target ids are content hashes of their label set, so editing one permutation regenerates exactly that permutation and leaves every other id, seed and cached sample untouched. (Val-split membership is also id-derived, so a changed permutation may switch splits.)

### After changing the harness

A change under `src/lib`, `src/scripts`, `src/validation`, `src/types` or the build and render configuration can alter generated artifacts without touching an authored module. There are three outcomes: nothing to run, the machinery guard stops the next run and asks for a full `--rebuild-graph`, or the change needs an identity bump because the guard cannot see its effect. Classify the change by its effect on pairs you did not edit, then run what its row names for every standard that has `out/dataset-<spec>/`. `/update-harness` walks through the steps. The guard and its two limits are described under [development no-op detection](#specs-and-the-union-dataset).

| Kind of change | Constant or mechanism | What to run |
| --- | --- | --- |
| Code outside the generation and validation pipeline: explorer, reports, checks, docs tooling | Not in `pipeline_machinery`, the runtime import closure of `src/scripts/generate-dataset-container.ts`, `src/scripts/generate-dataset.ts` and `src/scripts/validate-dataset.ts`. The guard stays silent. | `npm run check:affected`. Nothing else. |
| Shared code that generators or views import, such as `src/lib/random.ts`, `src/lib/resolvers.ts` or `src/types/schema.ts` | A `source:` node in the dependency graph. Automatic: exactly the importing pairs are invalidated. No guard, no bump. | `npm run generate:dataset -- --spec=<spec> --affected`, then validate. The run has no preview and renders at once. A file that every module imports makes it a full re-render: `random.ts` and `schema.ts` reach all ccss pairs today, so ask the owner first. If the pipeline also runs the code for pairs that do not import it (`src/lib/final-annotations.ts`), use the row on changed rows or pixels: bump first and do not probe with `--affected`. |
| Pipeline machinery with unchanged output: refactoring, diagnostics, performance | Machinery guard in `src/lib/development-observation.ts`. Generation and live validation stop with `pipeline machinery changed: <files>` until a rebuild records the new baseline. | `npm run generate:dataset -- --spec=<spec> --rebuild-graph` (full only). Expect a graph-only publication and no rendering. |
| Matching or graph construction that changes matches, plans or edges | Same guard, except for a file that is itself a graph input (`src/lib/ontology.ts`, `src/lib/target-policies.ts`, `src/lib/weighted-choice.ts`): the guard does not watch those. The rebuild rematches everything and re-renders only pairs whose nodes changed. No bump: `MATCHING_POLICY_EPOCH` is for a persisted-contract migration. | The same rebuild, and `npm run check:affected -- --rebuild-graph` so the standards check does not reuse persisted matches. |
| Machinery that changes rows or pixels of unchanged pairs: seeding, fingerprints, deduplication, annotations, metadata | The guard fires, unless the file is itself a graph input such as `src/lib/final-annotations.ts`. Either way a rebuild alone re-executes nothing for unchanged pairs, because no node identity changed. Bump `GENERATION_PIPELINE_VERSION` in `src/lib/dataset-manifest.ts` (every pair) or the family identity version beside the generator, such as `MEASUREMENT_LINE_PLOT_IDENTITY_VERSION` in `src/generators/statistics/measurement-line-plot-identity.ts` (that family's pairs). | Bump, then the same rebuild. A pipeline-version bump re-renders every pair: ask the owner first. |
| Renderer: browser or image upgrade, capture policy, browser context | `CANONICAL_RENDERER_ID` in `src/lib/render-environment.ts`, kept consistent with `CANONICAL_RENDERER_IMAGE`, `PLAYWRIGHT_VERSION` and the `playwright` pin in `package.json`. The ID enters every pair identity. | Change the ID or its suffix, then the same rebuild. Every pair re-renders, and changed pixels need new VQA judgments: ask the owner first. |
| Render configuration outside the import closure: `vite.config.js`, `src/partials/head.html`, `src/fonts.css`, `scripts/run-containerized-generation.sh`, `scripts/wait-for-renderer.mjs`, and a rendering dependency changed in `package-lock.json` (React, Tailwind, Vite, Sass, fonts) | Neither watched nor an identity input. The lockfile keys only the container's dependency volume, so unchanged pairs keep their old pixels while every later render uses the new dependency. | Nothing if pixels cannot change. Otherwise a new `CANONICAL_RENDERER_ID` suffix plus the rebuild, or `--reset-graph`. Both re-render everything: ask the owner first. |
| VQA evaluator machinery: response schema, pass/fail policy (`src/lib/vqa-policy.ts`), model, thinking level (`src/lib/vqa-review.ts`), request handling (`src/lib/vqa-evaluator.ts`) | Guard only; not part of any cache key. The system prompt, checklists and ontology definitions are authored context and change the keys automatically. Stored reviews are checked against the current thinking levels and pass/fail policy (`vqaReviewIssue`). A thinking-level change, or a policy change that alters how a stored verdict normalises, therefore makes the next plain `validate:dataset` judge those records again, without `--force`. | The rebuild to record the baseline. After a schema or model change, `npm run validate:dataset -- --spec=<spec> --force` when existing images need fresh judgments. `--force` calls Gemini for every selected sample, and a thinking-level change does so for every cached record on the next plain run: ask the owner first. |
| Ontology package | Automatic. A changed `edugraph-ts` entry in `package.json` and `package-lock.json` changes the ontology provenance and reconstructs the graph. No other dependency is an identity: see the render configuration row. | The next `generate:dataset` run. No flag. |
| Persisted dataset format or planner semantics | `DATASET_MANIFEST_SCHEMA_VERSION` (`src/lib/dataset-manifest.ts`), `DEPENDENCY_GRAPH_SCHEMA_VERSION` and `DEPENDENCY_PLANNER_EPOCH` (`src/lib/dependency-planner.ts`): the previous graph becomes unsupported. `MATCHING_POLICY_EPOCH` (`src/lib/matching.ts`): every match and pair changes. `GENERATION_PLAN_VERSION` (`src/lib/compatibility.ts`): stored plans and receipts are rejected. `DATASET_STORE_SCHEMA_VERSION` (`src/lib/dataset-store.ts`) and `DATASET_GENERATION_BUNDLE_SCHEMA_VERSION` (`src/lib/dataset-execution-log.ts`): existing stores are rejected and no migration exists. Bump only together with the format change. | Ask the owner first. Then one full `--rebuild-graph` generation per standard, which renders every pair. Name the bump as the cause when updating the golden graph. After a bump of either store constant every generation mode fails on the old pointer: ship a migration in the same change, or get the owner's approval to remove `out/dataset-<spec>/current.json` before one plain full generation. |
| Explorer, release-index and report formats | `COVERAGE_*` in `src/lib/coverage-core.ts`, `src/lib/coverage-identity.ts` and `src/lib/coverage-observation.ts`; the `*_SCHEMA_VERSION` constants in `local-explorer-snapshot.ts`, `asset-index.ts`, `label-lens-release.ts`, `matching-diff.ts`, `label-architecture-audit.ts`, `external-semantics.ts` and `development-observation.ts`; `EVALUATOR_VERSION` in `label-dependencies.ts` (all under `src/lib/`). None enters a dataset artifact identity. | Regenerate the artifact the module writes, for example `npm run generate:standards-explorer`. No dataset run, with one exception: `coverage-identity.ts`, `external-semantics.ts`, `development-observation.ts` and `label-dependencies.ts` are also pipeline machinery, so an edit there makes the guard ask for the graph-only rebuild. |

## 7. Autonomous Agentic Loops & Orchestration Workflows

The repository provides eleven project skills under `.agents/skills/`. Each skill's `SKILL.md` is
the authoritative workflow; the reference library in [docs/](docs/README.md) remains authoritative
for authoring rules. Skills load those references and cite stable rule IDs instead of copying their
normative text.

| Command | Workflow |
| --- | --- |
| `/create-spec-from-standard {standardId\|targetFile}` | Create a reviewed two-pass target plan, then implement the approved standard spec. |
| `/implement-spec [{specModule}]` | Resolve reviewed `implementationTodos` through contract-first module work and production verification. |
| `/update-ontology [{specModule}]` | Turn authored `ontologyTodos` into formal ontology-repository issues. |
| `/fix-spec [{specModule}] [--generator=X] [--view=Y]` | Triage and repair matching, generation, rendering, VQA, and determinism failures for existing matches. |
| `/release-dataset [releaseTag]` | Prepare, validate, publish, monitor, and verify a dataset release. |
| `/update-gen {moduleName}` | Update one generator and adopt every affected consuming view. |
| `/update-view {viewName}` | Update one view and adopt producing generators when its mathematical contract changes. |
| `/review-gen [{moduleName}] [--file=spec\|code]` | Audit generator specs or implementations against the relevant reference Audit sections. |
| `/review-view [{viewName}] [--file=spec\|checklist\|code]` | Audit view specs, checklists, or implementations against the relevant reference Audit sections. |
| `/archive-plan [planPath]` | Archive completed architecture, design, structure and harness changes as chronological history; preserve genuine follow-ups. |
| `/update-harness [{change}]` | Change shared harness machinery: classify the change, test it, choose identity bump or graph rebuild, and confirm the effect on every generated dataset. |

A skill directory name may differ from its command name; the `name:` field in `SKILL.md`
determines the command. Read the selected skill completely before acting. For cross-role label or
payload decisions, load [docs/label-architecture.md](docs/label-architecture.md); for exact rules,
load the references routed by [docs/README.md](docs/README.md).
