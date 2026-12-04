# Target and matching tools

The commands that inspect competency targets and their matches, and the standards-spec
check. Load this when authoring or debugging targets, matching or the TODO backlogs. The
authoring rules are in [target-spec.md](../target-spec.md).

## `src/scripts/test-target.ts`
*   **Execution**: `npm run test:target -- --target=<target.id_or_prefix> --spec=<spec_module> [--raw] [--render] [--validate]`
*   **Function**: Inspects one production-normalized competency target end to end: supports full or prefix target IDs, which `(generator, view)` tuples it matches (with reasons for rejected pairs), the exact samples the pipeline would produce (keys, seeds, attempts, fingerprints, data), how they relate to the committed VQA cache, and — with `--render` — native debug images in `out/target-test/`. Pass `--raw` to select from source definitions before overlap deduplication. Cache-producing VQA uses canonical scoped generation plus `validate:dataset`, not the native `--validate` path.

## `src/scripts/show-matching-stats.ts`
*   **Execution**: `npm run show:matching -- --spec=<spec_module> [--raw]`
*   **Function**: Prints the matched `(generator, view)` pairs for the same normalized and deduplicated targets used by production generation. Every semantic match is reported; a cheap sample probe is shown as a separate success/failure status and never removes the tuple. Pass `--raw` to inspect every source target definition before overlap deduplication. Production `matchTargets` uses capability postings and returns only matches. This diagnostic command explicitly uses `diagnoseTargetMatches`, which traverses every type-compatible pair so it can also report rejection reasons; the potentially target/pair-sized rejection output never burdens production matching.

## `src/scripts/report-matching-diff.ts`
*   **Execution**: First capture a baseline with `npm run report:matching-diff -- --spec=<spec_module> --plan=<plan_name> --capture-before`; after target edits, rerun without `--capture-before`.
*   **Function**: Stores matching snapshots under `temp/spec-plans/<spec>/<plan>/` and writes `matching-diff.md` listing added/removed targets, moves between `implementationTodo` and active `spec`, and semantic generator-view pairs. Snapshots include production-normalized active targets plus implementation TODOs, so unsupported proposals remain visible. Baselines are protected from accidental replacement unless `--force` is explicit. The report is advisory, but target-spec review must account for every disposition and pair change.

## `src/scripts/analyze-target-distinctness.ts`
*   **Execution**: `npm run analyze:target-distinctness -- --spec=<spec_module> [--plan=<plan_name>]`
*   **Function**: Compares raw active and implementation-TODO definitions and reports identical permutation sets, containment, overlap, and definitions whose nearest permutations differ by only one ontology label. It also shows labels that stably discriminate one definition from the other. With `--plan`, writes `target-distinctness.md` beside the matching snapshots; without it, prints Markdown. This is an advisory review aid, not a validation gate.

## `src/scripts/show-implementation-todos.ts`
*   **Execution**: `npm run show:imp-todos -- [--spec=<spec_module>]`
*   **Function**: Inspects `implementationTodos` across target spec files. Lists each authored implementation definition, its `reuse`/`expand`/`new` generator and view roles, and the referenced target definitions.

## `src/scripts/show-ontology-todos.ts`
*   **Execution**: `npm run show:ont-todos -- [--spec=<spec_module>]`
*   **Function**: Inspects `ontologyTodos` across target spec files. Groups missing ontological concepts, listing standard IDs, missing labels, and detailed descriptions.

## `src/scripts/validate-standards-spec.ts`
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
    A match computes each target, generator and view capability hash once per input object.
    Delta matching shares those hashes between change detection, plan restoration and fresh
    matching. Each new operation reads the current catalog and target inputs.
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
