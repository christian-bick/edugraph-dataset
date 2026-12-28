# Standards explorer

The coverage explorer application, its snapshots and the commands that build and validate
them. Load this before changing the explorer, coverage generation or the tracked standards
tree. Deployment is in [release.md](release.md).

## Standards Explorer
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

The [store](../../src/standards-explorer/store.ts) starts the released index independently
of coverage. Once the development server confirms a snapshot is available, working-tree
coverage and the selected local index can load concurrently. Duplicate reads share pending
requests. A source change or refresh invalidates superseded responses, including failures.
An index failure leaves coverage browsable and offers **Retry samples**. Pending and
unavailable evidence have separate indicators so neither is mistaken for confirmed Ready.

The [browser reader](../../src/lib/asset-index-reader.ts) owns the index contract,
guard, exact label keys, lookup and image URLs. The [producer](../../src/lib/asset-index.ts)
re-exports it for Node callers and retains ontology and annotation checks. The browser
model builds a single lookup per immutable index object. Refreshing a local snapshot
replaces that object even when the working-tree revision string is unchanged.

The released index remains loaded in both modes, but status evidence follows the selected
asset source. A dataset-covered leaf is `Released` only when every implemented competency
permutation has an exact canonical label-set match with at least one sample in the active
index; otherwise it is `Ready`. Released mode therefore reports actual publication state,
while Local mode previews whether the immutable working-tree snapshot satisfies the same
asset-evidence invariant before publication.

## `src/scripts/map-standards.ts`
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

## `src/scripts/refresh-local-explorer.ts`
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
  same immutable core store when that complete input is unchanged. The local digest excludes
  only the index's `generated_at` publication time. A new snapshot keeps its own timestamps,
  while changes to requested labels, sample references, source or schema invalidate reuse.
  PNGs are admitted once into
  the content-addressed `.assets/` pool and hard-linked into later snapshots (with a copy fallback
  when links are unavailable), so an unchanged refresh writes no duplicate image bytes. The result
  record reports blob writes, reuses, links, and bytes written.

## `src/scripts/update-standards-source.ts`
*   **Execution**: `npm run update:standards-source -- --revision=<40-character-sha> [--source-dir=<path>] [--apply]`.
*   **Function**: Fetches only the named immutable CCSS revision (or reads an explicit offline source directory), converts its raw standards and domain groups into the explorer's canonical format, and compares the result with `public/coverage/ccss-tree.json` by stable standard ID and tree digest. The default is a read-only report with linear work counters. `--apply` atomically replaces the tracked canonical tree. The raw source, its revision, and its transport metadata are updater inputs only; routine generation, validation, and coverage never consume them.

### KMK Content source

The [source registry](../../src/lib/standards-registry.ts) loads the current CCSS tree or the
[KMK snapshot](../../data/standards/kmk.json) locally. An omitted selection resolves to CCSS
Content. Both adapters produce [ordered nodes](../../src/types/standards.ts) with separate
original and local identities. The [CCSS adapter](../../src/lib/ccss-hierarchy.ts) preserves
the explorer's browse order, searchable parent standards and terminal Modeling entry.
[Source competency lookup](../../src/lib/source-competencies.ts) uses raw spec exports so each
definition keeps its permutation IDs and exact label keys before duplicate draws are combined.
Registering a source has no effect on spec discovery or union membership. Current explorer
snapshots still use the CCSS paths and schemas.

The KMK file is both the accepted manifest and the offline inventory. Each scheme records
its own immutable IQB revision, byte length, digest, license and official KMK reference.
ESA and MSA share the Sek I commit. The [converter](../../src/lib/iqb-import.ts) reads only
the four pinned Turtle files using `parseOntologySources` from `edugraph-ts`. It retains the full w3id URI, parent,
notation and hashes of German wording. English summaries and editorial notes are independent
inputs. Numeric notation orders siblings even if RDF statements arrive in a different order.
The [rights and attribution notes](../plan/iqb/research.md#rights-and-attribution) explain
why the raw files, exam items and PDF text stay outside the snapshot.

```bash
# Fetch exactly the four files in the manifest and report differences.
npm run update:standards-source -- --spec=kmk

# Read those files by their original names from a single local directory.
npm run update:standards-source -- --spec=kmk --source-dir=temp/kmk-update/inputs
```

For an update, copy `data/standards/kmk.json` to `temp/kmk-update/candidate.json`.
Set the new commit and SHA-256 of each affected source file, keeping both Sek I revisions
aligned. The [source table](../plan/iqb/research.md#source-material) identifies the original
inputs. Add a `uri` and independently written `summary` for each new concept in its scheme's
`concepts` array. The updater derives the hierarchy, level, alternatives and wording hashes
again from RDF. Review changed hashes against the source, revise summaries and record
editorial decisions and secondary links in `notes`.

```bash
npm run update:standards-source -- --spec=kmk --manifest=temp/kmk-update/candidate.json --source-dir=temp/kmk-update/inputs
```

The report lists revisions, additions, removals, moves, changes to provenance and
applicability, affected definitions and unresolved references. Repeat the same command with
`--apply` to replace the entire file in one rename. Missing summaries, broken links, digest
mismatches, unexpected rights or unresolved competencies stop publication. To recover,
correct the candidate or restore the pinned input bytes and repeat the dry run.

[KMK stage roots](../../src/lib/kmk-source.ts) are `KMK.P22.i1`, `KMK.ESA22.ie`,
`KMK.MSA22.im` and `KMK.AHR12.l1`. A concept suffix such as `b2r` is unique only within
its scheme. [Leaf selection](../../src/lib/standards-hierarchy.ts) follows primary edges
once. Omitting a course returns the inventory across all alternatives. For example,
`sourceLeaves(tree, {root: 'KMK.AHR12.l1', course: {level: 'basic', a: 'A1', b: 'B1'}})`
selects 33 requirements. Advanced paths also include the common requirements.
