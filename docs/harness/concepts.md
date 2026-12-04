# Core concepts and types

The problem and payload types, and how capabilities, annotations, schema resolution and
matching plans fit together at run time. Load this before changing shared types, matching,
schema resolution or annotation assembly. The conceptual model is
[label-architecture.md](../label-architecture.md); the rules are in the reference library
indexed by [docs/README.md](../README.md).

## `AbstractProblem` & `ProblemStub`
Defined in `src/types/ml-engine.ts`, these types represent the JSON structure of a math problem.
*   **`ProblemStub`**: The data-only output of a Generator (`{ data }`).
*   **`AbstractProblem`**: The fully realized object injected into the dataset (`{ type, data, labels }`). Its ontology labels are resolved by orchestration, never authored by `generator.ts`.

## `RenderPayload` & `ViewTypeMap`
The data contract passed from the Playwright orchestrator into the browser's `window.renderView(payload)`. It contains:
*   `problem`: The `AbstractProblem`; `problem.labels` combines selected generator/view capabilities.
*   `viewId`: The string identifier of the view.
*   `targetLabels`: Original standard target claims retained as provenance, not emitted as artifact labels and not inspected by the pure view.
*   `isSolutionView`: A boolean instructing the renderer to display the problem with or without the solution filled in.
*   `seed`: The deterministic render seed derived from the sample identity. Views must draw **all** of their entropy from it — see `IMPL-V6` in [docs/implementation-view.md](../implementation-view.md).
*   `preparedView`: The admitted configuration, plan/variant identities, resolved view labels, and PRNG continuation. `withConfig` requires it and never repeats schema resolution in the browser.

To ensure end-to-end type safety between problem generators (which run in Node.js) and the React views (which run in the browser headlessly), the system utilizes:
1. **`ViewTypeMap`** (defined in [problems.ts](../../src/types/problems.ts)): A central contract mapping visual view identifiers to their expected mathematical data structure. A shared view may accept an explicit union of structurally distinguishable payload types, narrowing to the appropriate member before rendering.
2. **`ViewRenderPayload<TViewId>`** (defined in [ml-engine.ts](../../src/types/ml-engine.ts)): A utility type that automatically resolves to the correct type-safe `RenderPayload` for a specific view ID, eliminating the need for manual type assertions (`as ...`) within the view components.

**Environment Separation & Mapping:**
Because the Node orchestrator and generator configurations do not statically import the React view files (which are dynamically bundled by Vite and loaded headlessly inside Playwright via URLs), TypeScript cannot automatically inspect `window.renderView` in the browser code from the Node side. `ViewTypeMap` serves as a shared bridge, allowing the compiler to statically verify that generators specify view names compatible with the data structures the views expect to render.

## Capability Ownership and Task Projection

The clean conceptual model for target claims, dimension-neutral label declarations, capability
ownership, applicability, canonical payloads, projections, and dataset identities lives in
[docs/label-architecture.md](../label-architecture.md). The authoring references indexed by
[docs/README.md](../README.md) are normative and carry the stable rule IDs.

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
presentation contracts; see [SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).

The authored annotation dependency graph lives in `src/validation/label-dependencies.ts` and uses
ontology entity references connected through relation nodes. Its activation boundary, contextual
coverage exemptions and enforcement settings live in `src/validation/label-dependency-activation.ts`.
They compile into the evaluator contract, preserving diagnostic IDs and annotation-only
evaluation. Explicit conflicts are shared with the lens catalog and apply outside coverage too. The [label-policy reference](../label-policy.html) embeds
data generated from both declarations. Run `npm run update:label-dependency-review` after changing
them, and `npm run check:label-dependency-review` to detect stale review data. The policy's
evolution is described in the
[completed consolidation record](../history/012-numeric-annotation-consolidation.md#important-decisions).

Optional `inferredLabels` on the common spec contract describes additional annotations from
the complete owning configuration. It is a fallback with no matching capability: `produces`
supports validation and semantic discovery, while only actual callback results become annotations.
The [authoring alternatives and contract](../spec-general.md#spec-12--inferred-annotations-are-a-fallback-without-matching-capabilities)
explain when invariants, existing schema choices or explicit profiles are preferable. Runtime and
audit integration is recorded in the [completed dependency rollout](../history/008-label-dependencies.md#important-decisions).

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

The [canonical range rollout](../history/010-canonical-numeric-ranges.md#after) selects a tightest upper and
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
[SPEC-G2](../spec-generator.md#spec-g2--the-schema-maps-to-abstract-mathematical-configuration-only).

Dependent schema fields can read declared earlier resolved choices in the direct path, as they
already do in planned resolution. Opt-in capability alternatives retain more-specific realizations
of broad requests. Both are explicit schema contracts; the existing inference callbacks remain
independent additional annotations. See [SPEC-6](../spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references)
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
see [SPEC-6](../spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references) for
preservation and authoring requirements. Changes to this shared planning/sampling machinery
require an authoritative `--rebuild-graph` before accepting generated artifacts.
