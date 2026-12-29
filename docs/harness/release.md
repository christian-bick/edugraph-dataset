# Release and deployment

The CI, deployment and release workflows, and the release artifacts: the asset index,
standards graph and label-lens catalog. Load this before releasing a dataset or changing a workflow under
`.github/workflows/`.

## Deployment and release workflows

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

## `src/scripts/generate-asset-index.ts`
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

## `src/scripts/validate-asset-index.ts`
* **Execution**: `npm run validate:asset-index -- [--index=<path>] [--dataset-dir=<path>] [--spec=<spec_module>]`
* **Function**: Validates the asset-index schema and release revision, canonical label-set
  grouping, independent sample modes, exact correspondence with the merged public metadata,
  ontology-aware requested-label coverage (each published capability may be equal to or more
  specific than the requested claim), and on-disk image presence. With `--spec`, it additionally
  requires exact asset evidence for every normalized production target permutation. Defaults
  to the local public index and `out/dataset`; release passes its temporary index with
  `--spec=<spec_module>` so a target cannot remain `Ready` after publication.

## `src/scripts/generate-label-lenses.ts`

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

## `src/scripts/validate-label-lenses.ts`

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
[SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence);
its coverage activation graph is not a classifier loss mask. No public metadata field is added.

## `src/scripts/generate-standards-graph.ts`

Run from a clean checkout with a candidate tag matching the locked ontology. The command
defaults to `out/dataset`. Use a separate directory for a local preflight.

```bash
npx vite-node -c vite.node.config.js src/scripts/generate-standards-graph.ts --revision=<tag> --output-dir=temp/graph-preflight
npx vite-node -c vite.node.config.js src/scripts/generate-standards-graph.ts --revision=<tag> --output-dir=temp/graph-preflight --check
```

The workflow writes three files to the merged dataset root and attaches the same bytes
to new and updated GitHub releases. The read-only `--check` rebuilds all three files
from the checkout and rejects any byte difference before upload. The command requires
no generated samples, matching catalog or VQA results.

- `release-manifest.json` records the release, commit, ontology tag, graph filename,
  schema version and SHA-256 digests of the graph and schema. Each edition reports
  counts by level and mapping status, total nodes, leaves, mapped leaves and alternatives.
  The explorer's `coverage-manifest.json` remains independent.
- [standards-graph.schema.json](../../data/standards/standards-graph.schema.json) is the
  draft-07 schema. The release workflow validates the exported files with Python
  `jsonschema` 4.25.1 before upload. The producer also checks each forest, cross-reference, alternative ID,
  eligible descriptor, Area and Ability, and specialization-aware conflicts.
- `standards-graph.json` contains an ordered `frameworks` array. Group by `framework`
  for a curriculum selector and key nodes by `(framework, edition, code)`. Each edition has
  ordered `roots` and a `nodes` dictionary. CCSS 2010 keeps the original source levels
  and follows explorer order without synthetic display groups. KMK 2022 covers Primary,
  ESA and MSA. KMK 2012 covers AHR. Keep the IQB URI in `sourceId`, the English summary,
  stage, course level and A/B alternatives together. Follow only `children` for traversal.
  The three directed connection lists contain local codes in original order.

Mappings follow authored active targets and implementation TODOs before production
deduplication. Each `required` array is one conjunction of sorted full IRIs. Resolve
dimensions and specialization from `ontologyVersion`. CCSS 2010 IDs use `t-` plus
the first 16 lowercase hex characters of SHA-256 over UTF-8
`JSON.stringify([code, sortedIRIs])`. Other editions use
`[framework, edition, code, sortedIRIs]` with the same encoding. Reordering alternatives
preserves IDs. A changed set receives a new ID.

`structural` identifies branches. A leaf without an authoring decision is `unknown`.
Only exclusions yield `outsideScope`. Pending ontology work with no expressible alternative
is `unmapped`. Mappings alongside exclusions or ontology gaps are `partial`. Otherwise
authored mappings are `complete` even if their generators are pending. Use the asset index
separately for evidence. The [dataset card](../../HF_README.md#file-layout) shows examples.
