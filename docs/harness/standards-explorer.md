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
Release / Preview selector. Preview reads the deployed main snapshot under
`public/coverage/preview/` at `?view=preview`. Release omits the query parameter and reads
`public/coverage/latest/`. Run `npm run dev` and open `/` for local working-tree development.
Use `/modules.html` for direct renderer previews.

The header picker shows the country's flag, standard code and full name in each option.
It defaults to CCSS. Open `?view=preview&standard=kmk` to browse
**Bildungsstandards der KMK**. The dimension defaults to Content. The selector stays hidden
until the selected standard has multiple dimensions. An unavailable Release selection
offers an explicit switch to Preview. The active standard and dimension are independent of
the channel and sample source. Changing hierarchies clears the search, filters and details.
The search field stays above the list in **Standards** and is hidden in **Task backlog**.
Press `/` to focus it or `Escape` to clear the query. It searches across all grades or stages
of the selected standard. KMK accepts source notation, IQB URIs, local IDs and English summaries. AHR level
and alternative choices apply to rows, source totals, task membership and details together.

## Coverage catalog

The [catalog reader](../../src/types/coverage-catalog.ts) expects
`/coverage/<channel>/coverage-catalog.json` with schema 1, channel, generation time, source
ref and SHA. Each entry identifies a standard, dimension, display name, semantic core key
and version. The [publisher](../../src/lib/coverage-publication.ts) writes three paths per
entry under `bundles/<manifest-sha256>/` and replaces the catalog last.

| File | Contents |
|---|---|
| `<standard>-tree.json` | Ordered source hierarchy with roots, parentage, source identifiers, applicability and a default root. CCSS also retains its original display tree. |
| `<standard>-coverage.json` | Metadata, evaluations keyed by scored leaf, authored definitions with exact permutation keys, match outcomes and grouped tasks. |
| `coverage-manifest.json` | Schema 4, channel, timestamp, repository and ontology provenance, selection and core input key. |

Preview includes all registered Content bundles. The release build selects CCSS and
KMK in that order. Both channels also write the original top-level CCSS triple for
compatibility with older clients. The [browser](../../src/standards-explorer/bundles.ts)
requests only the selected bundle. Only a **404 for the latest catalog** enables the
legacy CCSS paths, supporting manifest schemas 2 and 4. A malformed catalog, missing
advertised file, wrong channel or inconsistent publication remains an error. Rebuild and
deploy a complete snapshot to repair it. Retain the previous versioned paths while a
reader can still hold their catalog.

## Local snapshots and sample evidence

Vite intercepts Preview routes and serves completed local snapshots.
**Refresh local data** explicitly builds working-tree coverage, the local asset
index, and a copy of every selected PNG under `temp/standards-explorer-preview/<id>/`.
The refresh endpoint streams newline-delimited progress events to the explorer so the status
panel reports each build stage while the immutable snapshot is being prepared.
Snapshots become visible only after the schema 3 completion marker `snapshot.json` is
written. A failed refresh leaves the previous snapshot intact. The status route
`/__edugraph/local-snapshot/status` and the final event from
`POST /__edugraph/local-snapshot/refresh` return `snapshot_id`. The client pins the catalog,
all three selected files, the local index and PNGs with `?snapshot=<id>`. An expired pin
returns HTTP 409. Reload to select the newest completed snapshot or refresh to replace an
old format. Reloads and source edits do not rebuild or
invalidate data implicitly. Vite neither watches nor streams from `out/`, preventing the
explorer from retaining Windows handles across atomic dataset swaps.

A local refresh requires the [active shared pin](generation.md#shared-evidence) and indexes all its consumers, including selected isolated curricula. A local snapshot without a pin needs a refresh. It uses the same verified selection as merge and index. It checks the source bindings, both modes, the indexed asset inventory and the bytes of new or reused local blobs. A mismatch prevents publication and leaves the previous complete snapshot in place. The completion marker records the shared evidence pin under the store writer lock. If the pin advances during refresh, the incomplete snapshot is discarded. A changed pin invalidates the previous local snapshot even when only the bytes changed. Refresh local data to select the new evidence. [Recover a missing pool](generation.md#selecting-and-recovering-a-snapshot) before refreshing. The release builder still selects eligible standards only.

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

The released index remains loaded in both modes. Status evidence follows the selected
asset source. An available index must contain a sample with the exact canonical label set
for every implemented permutation to move a matched leaf from Ready to Released.
Local mode previews this check. KMK Preview uses **Samples found** because its source
can be newer than Latest. Standard details show coverage status, common labels and label permutations.
Only authored, matched permutations can display samples. Open a sample to see its
generator and view.

The percentage beside the standard picker shows the share of targets matched across
all stages or grades for the selected standard and dimension. It reflects the AHR
course and alternatives and stays visible while browsing, searching or viewing details.
Both rings split the matched portion into teal for targets in fully covered entries
and light green for matches in partially covered entries. Gray represents unmatched targets.
The displayed percentage combines both matched groups. The overview lists the target
and entry counts beside the ring and the number of matches in each color below it.

The rings and bars count each label permutation in the details panel once per source
entry. The total includes active targets and targets awaiting implementation. Each
matched active target contributes even when other targets in the same entry are
pending. Ontology tasks, scope exclusions and entries awaiting analysis have no
target permutations of their own. Older snapshots without individual match results
use the entry's dataset coverage flag for all its active targets.

The coverage panel opens on the selected KMK stage or CCSS grade and breaks it down
by strand or domain. A highlighted row marks the current strand or domain while the
totals stay scoped to the whole stage or grade. Navigation and coverage use the same
inline badges for CCSS domains and KMK strands. They preserve the source notation,
including the AHR `L` prefix. Selecting a domain shows its full title and any grade
expectations in the results heading. Choose **All stages** or **All grades** to compare
the whole standard. Cross-stage search opens that overall view. The AHR course and
alternatives apply in both views.

The overview also counts each selected terminal source entry once. An entry with any active
target, TODO or exclusion counts as authored. All its in-scope work is covered when it
has active targets, every permutation matches and there are no implementation or ontology
gaps. An entry with both completed work and exclusions contributes to this in-scope count.
The separate fully covered count excludes mixed-scope entries. The entry total includes
every selected entry, even those fully excluded or awaiting analysis. The current CCSS
figures are 466 authored, 465 with all in-scope work covered and 461 fully covered out of 467.

## `src/scripts/map-standards.ts`
* **Execution**: `npm run generate:standards-explorer -- [--output-dir=<path>] [--channel=latest|preview] [--source-ref=<ref>] [--source-sha=<sha>] [--rebuild-graph]`
* **Function**: Reads the tracked canonical standards tree, regenerates dataset coverage metadata and authored-package
  task backlog consumed by the standards explorer, plus the snapshot manifest. Implementation
  and ontology tasks are grouped by stable package id. It shares the coverage builder with
  the local refresh script so development and deployment semantics cannot drift. The default output is
  `public/coverage/preview/` for an explicit manual snapshot; release and deployment
  workflows pass explicit output directories and source identity. Normal local preview
  does not run this command. One run loads the type graph and module catalogs once, builds one
  compatible generator/view index on demand and shares it across both standards. It uses
  a prefix index per hierarchy for active targets and implementation TODOs. Ontology
  TODOs and exclusions reference exact leaf IDs. The final structured work-counter line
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
* **Input identity**. Routine coverage reads `public/coverage/ccss-tree.json` or
  `data/standards/kmk.json` offline and records its exact path, byte length and SHA-256
  digest. Manifest schema 4 uses input schema 6 and producer epoch `standards-coverage-v6`.
  Selection includes the standard, dimension, grade, high-school exclusion, course and optional
  asset-index digest. The grade and K–8 switches apply only to CCSS. KMK publishes the whole
  inventory for interactive course selection. The remaining fields record the source digest,
  exact `edugraph-ts` package provenance, used ontology semantic hash and repository ref,
  SHA and content digest. Each standard uses its own target closure and ontology usage.
  Shared imports affect all consumers. The common capability scan covers generator and
  view specs with their reachable local model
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
  each standard. An unrelated entity update reuses the core, while the
  projection still records the current ontology version. On a local hit the mapper performs no
  generator/view discovery or target matching. The observation is an untracked acceleration index,
  never part of the core key and only published after a successful operation. CI, release, and
  deployment pass `--rebuild-graph`: the full coverage computation remains the authoritative gate.

## Validating and recovering a publication

The [validator](../../src/scripts/validate-coverage.ts) checks catalog completeness,
compatibility files and every selected bundle against its canonical adapter, current
inputs and verified core projection. It checks the identities of the selected leaves
as well as their count. A missing leaf cannot be offset by adding another. Ambiguous
or unresolved references are reported by standard. The CCSS K–8 diagnostic uses the
adapter's 287 leaves. Modeling retains the existing warning about its High School parent.

Use the same cache directory for generation and validation. For example, to recover from
a damaged or missing cache, select a fresh directory for both commands.

```bash
npm run generate:standards-explorer -- --output-dir=temp/explorer-check/preview --core-cache-dir=temp/explorer-check/core --rebuild-graph
npm run validate:coverage -- --coverage-dir=temp/explorer-check/preview --core-cache-dir=temp/explorer-check/core --rebuild-graph
```

Repeat without `--rebuild-graph` to check reuse. Core schema 3 and observation schema 3
isolate older entries. An unchanged Preview should hit both cores and observations
without reading capability catalogs. Changing the KMK inventory alone leaves CCSS
reusable. After a coverage machinery change, reconstruct both projections. If the dataset
machinery guard also fires, follow [harness changes](harness-changes.md) for the separate
dataset graph. This migration needs no image or VQA identity bump.

## `src/scripts/refresh-local-explorer.ts`
* **Execution**: Invoked by the local explorer's **Refresh local data** action.
* **Function**: Builds working-tree coverage, replays the union asset selection, and copies
  the selected PNGs into a complete versioned snapshot under
  `temp/standards-explorer-preview/`. Vite defaults to the newest completed snapshot and
  neither watches nor streams from `out/`. Reloading the explorer therefore performs no
  dataset reads, and canonical generation can atomically replace a standard dataset while
  an older snapshot remains open in the browser. Refresh retains the newest two completed
  snapshots and best-effort removes older versions after open response streams have closed.
  It reads the same tracked canonical sources as deployment coverage,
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
Registering a source has no effect on spec discovery or union membership. The
[KMK module metadata](../../src/spec/kmk/_module.ts) places KMK after CCSS in the union.
The [four stage specs](../plan/iqb/README.md#6-complete-content) supply active targets,
implementation and ontology tasks, and scope exclusions. The explorer derives analysis
groups from requirements without an authored disposition.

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
