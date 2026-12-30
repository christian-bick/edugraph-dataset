# Release and deployment

The dataset publishes a standards graph, asset index, coverage bundles and label lenses.

## Deployment and release workflows

A push to `main` runs [Validate Main](../../.github/workflows/validate.yml). Its
[quality gates](../../.github/actions/quality-gates/action.yml) build once, run the complete
test suite once and call `npm run check -- --source-only` in an empty workspace. This checks every development
module, including isolated ones. Preview rebuilds every registered standard and dimension.
Validation compares the projections with the source inventory, authored dispositions,
permutations, exclusions, task package IDs and affected requirements. Each job rebuilds
its own coverage core. Only the npm download cache is shared.

The [release job](../../.github/workflows/release.yml) checks out the version tag, verifies
its commit and repeats the quality gates. Release selection follows
[`listUnionSpecs()`](../../src/lib/spec-catalog.ts) in declared order. The same selection
drives the union, index, evidence trace and Latest coverage. CCSS comes first, followed by
KMK. The shared store can also include isolated development standards. Never infer release eligibility
from an image owner, an available bundle or the presence of a spec directory alone.

### What coverage means

The CCSS completion milestone covers in-scope mathematics Content, K–12. German mathematics
Content has four milestones, Primary (end of grade 4), ESA (grade 9), MSA (grade 10) and AHR
(Abitur). The [Phase 3 inventory](../plan/iqb/02-content.md#phase-3-handoff) records 205
requirements, of which 14 have complete support, 127 have partial support and 64 still need
their first exercises. Use English exercises and summaries. Retain the
[standards and font notices](../../README.md#third-party-data-attributions) in the repository
and the [dataset card](../../HF_README.md#license). The IQB vocabulary data carries CC0 1.0.
The KMK documents, CCSS text and Achieve the Core metadata have separate terms.

- **Spec complete** means every reviewed competency has an active target, an implementation or
  ontology TODO, or an explained exclusion.
- **Release compatible** means every active permutation matches, passes the shared audit and
  reaches exact evidence in the merged index. A joint release can carry open tasks in its
  coverage bundles. Only active targets yield samples.
- **Content complete** requires released evidence for every in-scope competency, with no pending
  analysis or TODOs. Report exclusions separately. Processes and mathematical practices remain
  a separate dimension.

## Prepare a pinned snapshot

Use Node.js 24, Docker and `npm ci` in a clean checkout. The tag supplies the source,
[draw lock](../../data/release/draw-lock.json), [manifest pin](../../data/release/shared-evidence.sha256)
and committed visual QA records. The [preparation command](../../src/scripts/release-dataset.ts)
resolves the declared modules and runs one canonical generation with `--from-lock`. The draw
lock records order, ownership, retries and expected image digests. Source matching rebuilds
the annotations, review keys and bindings. The host checks the active pointer and manifest
bytes against the Git pin before auditing. No per-standard generated folder, private archive
or download credential is required. Review records stay with physical owners, including
historical owners. A consumer that owns no images needs no local review file.

Keep a verified export with its source revision, draw lock and owner caches before
[store cleanup](generation.md#srcscriptsprune-storests). The checkout's release pin is
protected automatically. List every other locally retained release and rollback pin with
`--keep-pin`. To [restore a prior release](generation.md#selecting-and-recovering-a-snapshot),
use the matching checkout and an intact export or reconstruct from its own lock. Public
files and the optional PNG cache cannot stand in for the operational manifest.

For a changed candidate, follow the [shared generation procedure](generation.md#shared-evidence)
to update the lock and pin from the audited incremental result. To prove reproducibility,
repeat generation and merge in a fresh checkout of that candidate with no previous `out/`
or downloaded images. Compare the manifest digest, split membership, ordered public
`metadata.jsonl` bytes and PNG digests with the incremental result. Investigate differences
before tagging. A missing review requires separate authoring and validation. Release and
deployment never call live Gemini QA.

### Optional image cache

The release job looks for `edugraph-render-cache.tar.gz` on the previous public GitHub Latest
release, excluding the tag being built. It pins the download to that version and verifies the
GitHub asset digest. Only regular `images/<64-lowercase-hex>.png` files with a matching
locked length, PNG signature and SHA-256 can enter `out/.render-cache/images/`. The job
limits the download to 512 MiB and the expanded tar to less than 1 GiB, with up to 20,000
entries and 16 MiB per file. Links and unexpected paths invalidate the staged cache.
The job never extracts archive paths into the [shared store](generation.md#shared-evidence).

Missing assets, network errors and rejected archives leave the canonical renderer to
recreate the images. A partial cache saves only the renders it can verify. The release
workflow publishes no cache asset. Keep operational manifests and QA records out of any
image archive. To recover without a cache, repeat the rehearsal from the same commit
in a fresh directory, retaining any damaged store separately for diagnosis.

## Rehearse a release

Run the same two offline commands locally and on the runner. Use Node 24, Docker and
Python 3.11 or newer. Start in a fresh clone at the candidate commit with `npm ci`.
For a cold rehearsal leave `out/` absent. Preparation refuses to overwrite a store,
merged dataset or previous release stage. Use a new checkout to retry a failed build.
The revision below is an example. Choose an unused revision matching the installed ontology.

```bash
set -euo pipefail
tag=v0.40.0-03
sha=$(git rev-parse HEAD)
python -m pip install 'jsonschema==4.25.1'
npm run prepare:release -- --revision="$tag" --source-sha="$sha"
digest=$(sha256sum temp/release-assets/receipt.json | cut -d' ' -f1)
npm run verify:release -- --revision="$tag" --source-sha="$sha" --digest="$digest"
```

[Preparation](../../src/lib/release-preparation.ts) applies the following checks.

1. Verify the clean source, ontology, policy and committed inputs. Enter the shared
   planner through the first eligible module. Plan all eligible and adopted consumers
   together and render only missing draws. Independently audit the reconstructed pool
   once on the host. Missing, stale, conflicting or failing reviews stop the build.
2. Check split integrity per consumer. Materialize the eligible union and index from
   that same audited selection under the pin lock. [Trace](../../src/lib/release-evidence.ts)
   every authored ID and generator/view path against the serialized index, including
   aliases. Run `validate:asset-index` separately for each eligible module.
3. Build and verify the graph, schema, manifest, label lenses, coverage report and
   Latest catalog. The index and Latest bundles use the source commit time in UTC,
   so the catalog paths are repeatable. Preview retains its ordinary generation time.
   Stage the exact tracked license and dataset card with the public rows and images.
4. Write [one receipt](../../src/lib/release-receipt.ts) to `temp/release-assets/receipt.json`
   after validating the exact contents of `out/dataset/` and `temp/github-release/`.
   The receipt records the pin, draw lock digest, source, policy and review tree IDs,
   split counts, metadata and PNG hashes, all GitHub assets and both payload digests.
   Each tree hash covers the UTF-8 ordered relative paths, lengths and SHA-256 values.
   The receipt stays outside both uploads.

Keep the printed digest separately. Compare the candidate and runner digests for the
same tag and SHA. A mismatch requires investigation before promotion. `verify:release`
rechecks the clean source, active pin and manifest, then reads both payloads again
and compares them with the retained digest. An unexpected file, missing bundle, link,
or changed byte aborts publication. Standalone merge, index and trace commands still
perform their own audits. For a promotion rehearsal comparing the earlier isolated
snapshot, pass `--baseline=<phase-3-pin>` to `src/scripts/trace-release-evidence.ts`.

## Publish and deploy

For a release, push a new version tag or dispatch the workflow with an unpublished
`release_tag`. The `dataset-publication` concurrency group serializes uploads and tagging
on the shared Hugging Face branch. The [publish action](../../.github/actions/publish-dataset/action.yml)
verifies both payloads and rejects a pre-existing dataset tag. It uses a single upload
commit guarded by the recorded branch head. The pinned client's batched uploader applies
that guard only to its first commit, so the action disables batching. It tags the returned
commit and verifies that the new tag resolves to it.
The workflow rechecks both trees against the same digest before creating GitHub Latest. Existing releases are never
overwritten. The staged JSON includes `asset-index.json`, the identical `label-lenses.json`,
`coverage-catalog.json`, versioned bundle files and three legacy CCSS aliases
(`ccss-tree.json`, `ccss-coverage.json`, `coverage-manifest.json`). GitHub filenames flatten
the catalog paths using hyphens. Only the catalog decides where these files belong on restore.
The release also includes the [standards graph](#srcscriptsgenerate-standards-graphts),
its schema and `release-manifest.json`. Verify that those files and the lens catalog are
byte-identical across Hugging Face and GitHub at that tag.

[Deployment](../../.github/workflows/deploy.yaml) runs from the validated main commit. A
successful push validation supplies its exact SHA. Manual and release dispatches run the
quality gates on the triggering main SHA. The workflow rebuilds Preview, resolves Latest
once, records the GitHub asset digests, fetches the tag commit and downloads that tag’s JSON.
The restore step verifies digests, revision, source, ontology, bundle membership, CCSS aliases,
index and lens provenance before building the site. A pre-catalog release such as
`v0.40.0-01` uses its original CCSS files. A broken catalog cannot fall back to those files.

```bash
# With the captured GitHub release JSON, its downloaded files and its peeled tag SHA
npx vite-node -c vite.node.config.js src/scripts/release-assets.ts --action=restore \
  --release=temp/release.json --input-dir=temp/release-download \
  --output-dir=public --revision="$tag" --source-sha="$sha"
```

Use a clean deployment checkout. The restore refuses to overwrite a local Latest or index.
The `coverage-explorer-production` group serializes deployments. Workload Identity Federation
authenticates the trusted main workflow for the `edugraph-coverage` Firebase Hosting site in
`edugraph-438718`. Firebase serves the explorer, coverage files and release index.
Hugging Face serves PNGs pinned by the index revision. On failure retain the previous complete
deployment and retry with a verified set of matching artifacts.

## `src/scripts/generate-asset-index.ts`
* **Execution**: `npm run generate:asset-index -- --revision=<release_tag_or_commit> --output=<path> [--repository=<owner/dataset>]`

The [shared selection](../../src/lib/evidence-release.ts) supplies both merge and index. Before publishing, the index builder compares the public metadata and each image digest with the eligible selection, including independently drawn solutions. An image can belong to several label sets when their receipts admit it. No second question-based deduplication pass runs. The builder writes a staged index beside its destination and checks the evidence pin under the writer lock before replacing the previous file. Local development uses the explicit explorer snapshot.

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
to the new GitHub release. The read-only `--check` rebuilds all three files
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
