# Command reference

Run these scripts from the repository root. Replace angle-bracketed placeholders with real values and omit the square brackets around optional arguments. Pass script options after npm's `--` separator, as in `npm run generate:dataset -- --spec=ccss`. Repository CLI scripts use `--name=value` for values and `--name` for switches. Invalid arguments produce a usage message. [Project setup](../README.md#first-steps) · [Contributor index](README.md)

## Development and tests

Choose a test tier according to the scope of the change. [Test tiers](content-authoring.md#tests) · [Standards explorer](harness/standards-explorer.md)

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite for the explorer at `/`, renderer previews at `/modules.html`, and native target or sample replays. |
| `npm run build` | Build the explorer for production. |
| `npm run preview` | Serve the production build locally. |
| `npm run test [-- <path>]` | Run fast unit tests, optionally filtered by path. |
| `npm run test:integration` | Run catalog, real-standard and end-to-end integration tests. |
| `npm run test:proof` | Run exhaustive catalog and finite-domain proofs in isolation. |
| `npm run test:all` | Run the complete local and CI test suite. |
| `npm run test:coverage` | Run all three tiers with coverage and enforce the per-file generator coverage gate. |

## Static checks and repository tools

Use the affected checks during development and the full checks for completion. [Check details](harness/checks.md) · [Inner loop and completion gate](content-authoring.md#inner-loop-and-completion-gate)

| Command | Purpose |
| --- | --- |
| `npm run lint [-- --files=<comma-separated-paths>]` | Run Biome on repository JavaScript and TypeScript to enforce the module dependency table and import syntax. |
| `npm run review:policy [-- --base=<git-ref> --file=<path>]` | List changed policy files and the reason each needs human confirmation. Repeat `--file` to include proposed paths before editing. [Review procedure](harness/checks.md#human-approval-for-policy-changes) |
| `npm run check [-- --spec=<module>]` | Check all sources and, when the shared store exists, its bindings, images, splits and annotations. Use `--source-only` to skip generated checks explicitly or `--require-evidence` to fail on a missing store. [Selection rules](harness/checks.md#srcscriptscheck-allts) |
| `npm run check:affected [-- --base=<git-ref>]` | Select and run checks and related tests for changed files. |
| `npm run check:types` | Type-check the project without emitting files. |
| `npm run check:generator-view-specs` | Check generator and view declarations and implementation contracts. |
| `npm run check:labels` | Verify each implementation declares the labels it references in its own spec. |
| `npm run check:docs` | Check documentation links, rule IDs, guide routing, command coverage and the agent permission list. |
| `npm run check:label-dependency-review` | Check whether the review data in the label-policy reference is current. |
| `npm run update:label-dependency-review` | Refresh the label-policy reference after dependency or activation declarations change. |
| `npm run audit:label-architecture -- --spec=<module>` | Report label ownership, providers and overlaps across matched pairs. |
| `npm run audit:scope-completeness -- --spec=<module>` | List the Scopes each matched pair resolves, omits or adds. |
| `npm run audit:label-dependencies -- --spec=<module> [--strict]` | Inspect current selections and the standard's referenced physical annotations. The default writes findings for review. |
| `npm run prune:temp` | Preview scratch entries untouched for 14 days. Add `-- --apply` to remove them. |

## Targets and matching

Inspect which generator/view pairs can realize a competency, and compare them before and after a target edit. [Matching tools and diagnostics](harness/targets-matching.md)

| Command | Purpose |
| --- | --- |
| `npm run check:standards-spec -- --spec=<module>` | Verify target IDs, definition distinctness, label eligibility and matching coverage. |
| `npm run show:matching -- --spec=<module>` | Show every matched pair for production-normalized targets. |
| `npm run test:target -- --target=<id> --spec=<module>` | Inspect fresh matches, rejections and example draws without reading or writing review records. Pass `--raw` to select an alias. |
| `npm run report:matching-diff -- --spec=<module> --plan=<name> [--capture-before]` | Capture the baseline with `--capture-before`, then omit the flag after editing to report the difference. |
| `npm run analyze:target-distinctness -- --spec=<module>` | Compare overlapping or nearly identical target definitions. |
| `npm run show:imp-todos [-- --spec=<module>]` | List implementation TODOs for one standard. Defaults to `ccss`. |
| `npm run show:ont-todos [-- --spec=<module>]` | List ontology TODOs for one standard. Defaults to `ccss`. |

## Generation and stores

Generate a standard in the pinned renderer, then merge production standards for release. [Generation and stores](harness/generation.md) · [Dataset identity](harness/dataset-identity.md)

| Command | Purpose |
| --- | --- |
| `npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=lock --pin=<sha256> --artifact=<directory>` | [Write audited candidate release inputs](harness/generation.md#update-the-lock-after-a-change) to a fresh directory. |
| `npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=audit [--pin=<sha256>]` | Verify a shared snapshot offline against current sources, images, consumer bindings and QA. |
| `npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=export --pin=<sha256> --artifact=<directory>` | Write a verified, portable snapshot with operational metadata and PNGs. |
| `npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=restore --pin=<sha256> --artifact=<directory>` | Import and verify an exact snapshot before activation. |
| `npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=rollback --pin=<sha256>` | Verify and reselect a retained generation. `--root=<directory>` selects another shared store for rehearsal. |
| `npm run generate:dataset -- --spec=<module> --from-lock [--concurrency=<workers>]` | [Reconstruct the full shared pool](harness/generation.md#reproduce-a-release-from-source) from the checked-in draw lock and release pin in a clean checkout. Requires no active snapshot. Scope filters, `--affected`, and `--training-only` are incompatible. |
| `npm run generate:dataset -- --spec=<module> [--generator=<generator>] [--view=<view>] [--affected] [--training-only]` | Plan across the active pool. A subsequent full run finishes deferred validation draws. A full `--rebuild-graph` preserves compatible draws. For a missing or damaged pin, follow [recovery](harness/generation.md#selecting-and-recovering-a-snapshot). |
| `npm run generate:dataset:internal` | Run the orchestrator inside its container. The canonical wrapper invokes it. |
| `npm run merge:dataset` | Verify eligible standards and materialize their shared selection once in `out/dataset/`. |
| `npm run prune:stores -- --shared [--explorer] [--keep-pin=<sha256>] [--retain-days=30] [--json]` | [Preview cleanup](harness/generation.md#srcscriptsprune-storests) of shared manifests and PNGs. Repeat `--keep-pin` for every additional retained release or rollback snapshot. Use `--explorer` alone for local preview blobs. Applying an approved preview requires the same selection and `--apply=<preview-id> --offline`. |

## Validation and reports

Use live VQA to update judgments and the strict audit to check cached judgments offline. [Validation, audits and reports](harness/validation.md)

| Command | Purpose |
| --- | --- |
| `npm run validate:dataset -- --spec=<module> [--generator=<generator>] [--view=<view>]` | Validate canonical images with Gemini, update the VQA cache and write a report. |
| `npm run audit:dataset -- --spec=<module>` | Require exact passing VQA cache coverage for the full dataset. |
| `npm run audit:dataset:report -- --spec=<module>` | Display offline QA findings. Invalid evidence, changed pins and stale bindings still fail. |
| `npm run audit:images -- --spec=<module>` | Find byte-identical images, annotation conflicts and cross-split copies. Also accepts `--spec=union`. |
| `npm run report:churn -- --spec=<module> [--ref=<git-ref>]` | Compare the VQA cache with a Git revision and classify changes for each sample. |
| `npm run report:splits -- --spec=<module>` | Check leakage and redundancy and list every allocated path without validation evidence. |
| `npm run report:coverage -- --spec=<module>` | Write a Markdown report of label and label-combination frequencies. Also accepts `--spec=union`. |
| `npm run test:sample -- --sample="<sample-key>" --spec=<module> --no-validate` | Replay a physical key or unambiguous curriculum alias. Add `--no-render` to inspect the recorded draw offline. Shared replay never writes reviews. |

## Release artifacts

Prepare all payloads in a fresh clone. Keep the receipt digest for independent verification. [Release and deployment](harness/release.md)

| Command | Purpose |
| --- | --- |
| `npm run prepare:release -- --revision=<tag> --source-sha=<sha>` | Rebuild one pinned pool, audit it offline and stage the verified dataset and GitHub assets. Prints the release receipt digest. |
| `npm run verify:release -- --revision=<tag> --source-sha=<sha> --digest=<sha256>` | Recheck the committed inputs, active pin and both upload trees against the retained receipt digest. Neither command publishes. |
| `npm run generate:asset-index -- --revision=<tag> --output=<path>` | Map requested target label sets to released samples. |
| `npm run validate:asset-index -- --index=<path> --spec=<module>` | Check the index from the preceding command against the merged dataset and require released evidence for every exact target permutation of the selected standard. |
| `npm run generate:label-lenses -- --output=<path> --revision=<tag>` | Export the label-lens catalog for an immutable dataset revision. |
| `npm run validate:label-lenses -- --catalog=<path> --revision=<tag>` | Reconstruct the expected catalog and check membership and provenance. |

## Standards explorer

Build and verify the coverage snapshot, or update its standards source. [Standards explorer](harness/standards-explorer.md)

| Command | Purpose |
| --- | --- |
| `npm run generate:standards-explorer` | Build the Preview catalog, CCSS and KMK Content bundles, and original CCSS paths. Use `-- --channel=latest --output-dir=<path>` for a CCSS release projection. |
| `npm run validate:coverage` | Check every advertised bundle and the CCSS compatibility files against the checkout. Pass `-- --coverage-dir=<path>` to select a directory, or `-- --rebuild-graph` to reconstruct input identity as CI does. |
| `npm run update:standards-source -- --revision=<40-character-commit>` | Compare an immutable upstream revision with the tracked CCSS tree. Add `--apply` to update the tree. |
| `npm run update:standards-source -- --spec=kmk` | Compare four pinned IQB schemes with [KMK Content](harness/standards-explorer.md#kmk-content-source). Use `--source-dir=<path>` offline, `--manifest=<path>` for proposed inputs and `--apply` to replace the snapshot. |
