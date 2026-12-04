# Module dependencies

The harness must be able to discover a new target, generator or view without adding an import for its name. A generator receives resolved configuration in Node, and a view receives a prepared payload in the browser. Content depends on the explicit interfaces for its role, including shared authoring helpers such as the target builder and seeded random functions. A helper's location in `src/lib/` alone does not make it a content API. [Core concepts](concepts.md)

## What each module may reference

Read each row from **importer** to **allowed dependency**. These are the intended directions for production code. The examples below identify places that still need to move.

| Importer | Responsibility and allowed dependencies |
| --- | --- |
| Commands in `src/scripts/`, build config, CI and container launchers | Wire arguments, environment, I/O and exit behavior to shared operations in `src/lib/`. Invoke another command through its documented entry point when a separate process is required. Treat scripts as entry points: no module, including a sibling script or test, should import or re-export one. |
| Harness services in `src/lib/` | Share operations across commands and tests here. Services may use other library modules, contracts in `src/types/`, authored validation policy and runtime-appropriate packages. Catalog and execution adapters discover content by its declared interface. Keep imports of specific leaf targets, generators and views out of harness services. |
| Contracts in `src/types/` | Define payloads, schemas, generator/view interfaces and the identity rules attached to a payload. Depend on other contracts and their external vocabulary. Keep these modules usable from either runtime and independent of CLI, orchestration, UI and concrete content implementations. |
| Validation policy in `src/validation/` | Declare ontology-backed dependencies, lenses and VQA instructions. Declarations may use shared types, other policy declarations and the pinned ontology package. Evaluation, file access and reporting belong to harness services. |
| Targets in `src/spec/` | Describe competencies using the target contracts, ontology and target-authoring APIs such as `DatasetPermutationBuilder`. Matching connects targets to module specs by capability. A target should not import a generator or view implementation. |
| Generator and view `spec.ts` files | Declare capabilities through shared spec and schema contracts, ontology terms, resolvers and relevant profile declarations. Catalog loading should inspect a spec without drawing a problem or initializing a renderer. |
| Generators in `src/generators/` | Implement `ProblemGenerator` using their own spec, typed payloads, local or category-level math helpers and the shared authoring APIs for validation and seeded draws. Keep renderers, dataset storage, matching and CLI machinery outside this dependency chain. |
| Views, components and helpers in `src/visuals/` | Use the view's spec, `ViewRenderPayload`, `withConfig`, visual helpers, assets and browser-safe shared functions. Put a payload guard needed by both generator and view beside the shared contract, or put shared math in a runtime-neutral library module. Keep generator internals and Node dependencies out of the browser import chain. |
| Browser UI in `src/standards-explorer/` | Read published or local snapshots through their data contracts. UI modules may import browser-safe readers and guards. Node producers can share the snapshot types currently in `standards-explorer/types.ts`; the React components and store belong to the browser. |
| Tests and fixtures | Unit tests may import the unit under test. Integration tests may bring real producers and consumers together to verify their interface. Test a CLI by invoking it as a process and test its reusable implementation through `src/lib/`. Keep production modules independent of tests and fixtures. |

Importing a CLI can parse the caller's arguments, start work or set its exit code. Putting the reusable operation in `src/lib/` lets both CLI commands and tests call it without starting a process. For content, keep a helper local while only one module needs it. Siblings can share category helpers, and views can share visual components. A helper's runtime imports must work in every environment where its callers use it. [Shared-code placement](../implementation-general.md#impl-5--where-shared-code-goes)

## Where the harness meets content

The [target loader](../../src/lib/spec-catalog.ts) reads the selected standard's exports. The [model catalog](../../src/lib/model-catalog.ts) discovers generator and view specs. For execution, the [generator loader](../../src/lib/generation.ts) loads generator implementations by their discovered paths. The harness calls `generate(config)` and passes the prepared payload to the selected view through `window.renderView(payload)`. A static import of one particular generator into matching, or of its private helper into a view, couples the consumer to that family. [Generator and render contracts](../../src/types/ml-engine.ts)

Generated datasets, manifests and explorer snapshots cross the boundary as data read through their format or store APIs. The pinned `edugraph-ts/generated` package is a source of ontology terms for authored modules and the harness. [Generation and storage](generation.md) · [Explorer snapshots](standards-explorer.md)

## Static enforcement

The ESLint rule `edugraph/no-script-imports` enforces the entry-point boundary for `src/scripts/` and root `scripts/`. It reports imports and re-exports, including type-only references and literal `import()` and `require()` calls. For example, the full check imports `validateSpecs` from its library module and passes the docs CLI path to a child process. Tests can use those same interfaces. Run `npm run lint` for this rule alone. Both the full and affected checks also run it. [ESLint configuration](../../eslint.config.mjs) · [Script import checks](checks.md#script-entry-points)

The destination determines whether an import is allowed. For example, `import './build'` can refer to a library helper in `src/lib/` or a command in `src/scripts/`, depending on the caller. A TypeScript alias can reach the same command without spelling out its directory. The rule resolves these paths and checks both the requested path and the destination of a filesystem link. [Rule implementation](../../src/lib/eslint/no-script-imports.ts)

Review computed module names and browser boundaries separately. The catalog loads a discovered generator by its path. For browser safety, trace runtime edges through re-exports and helpers to catch dependencies on Node built-ins. A type-only reference can violate source ownership without loading code in the browser. [Source index](../../src/lib/model-source-index.ts)

For content boundaries, start with diagnostics on concrete imports. For example, the algebra expression view currently imports its payload guard from a generator helper. Moving that guard to the contract would keep the browser independent of future changes to the generator's imports. Account for existing edges before enabling a failing gate, and verify that the full and affected checks select it. [View import](../../src/visuals/views/operations/algebra-expression-model/view.tsx) · [Repository checks](checks.md)
