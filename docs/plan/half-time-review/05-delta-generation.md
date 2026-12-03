# 05 · Remaining potential in graph-based delta generation

Evidence levels are defined in the [index](README.md). The live figures come from the current
CCSS generation under `out/.dataset-store/dataset-ccss/`.

## The graph today

| Fact | Value |
| --- | --- |
| Nodes / edges | 23,834 / 268,262 |
| Images and VQA records | 4,884 each |
| Generation pairs / shards | 360 / 529 |
| Source-file nodes | 1,904 |
| Generation manifest | 51.1 MB as written, 39.1 MB without indentation |
| Stored generations | 195 files, 4.3 GB |
| Reading and parsing one manifest | 0.1–0.3 s |

The design holds up. Parsing is not a bottleneck, the planner's work is linear in nodes and
edges, and the unit of invalidation (the generator/view pair and its shard) is the right one.
The gaps are at the edges of the graph: what counts as an input, and what gets written.

## D1 · A change to a pure type file re-renders everything

**Checked in the code; the live-data analysis is confirmed by the verifier.** The
import-closure walker in `src/lib/model-source-index.ts` (lines 39–63) collects the module
specifier of every import and export declaration. It never tests whether the import is
type-only; `isTypeOnly` does not occur anywhere in `src/lib`. Pure type files therefore become
source nodes of almost every module. Seven files under `src/types/` without a single runtime
statement carry 4,832 of the 24,030 file-to-node edges in the live graph:

| File | Graph nodes that depend on it |
| --- | --- |
| `compatibility.ts`, `module-spec.ts` | 1,058 each |
| `view-spec.ts` | 684 |
| `problems.ts` | 596 |
| `generation-plan.ts`, `ml-engine.ts` | 531 each |
| `generator-spec.ts` | 374 |

None of them can change a pixel. `schema.ts` has the same reach but contains runtime code, so
it remains a legitimate input.

The reviewer replayed the stored execution plans:

- In the generation of 2026-12-02, an edit of five inserted and four deleted lines inside a
  doc comment in `ml-engine.ts` marked 4,884 of 4,884 images as affected. Without that root,
  the same plan affects 44 images in 8 pairs.
- Of the last 45 delta generations, 12 had a pure type file among their changed roots, and all
  12 re-rendered every image. In 11 of them other wide roots were present as well. Without the
  type roots, the twelve runs would have rendered 33,348 images instead of 39,990: 17% fewer.

The clean example shows the upper bound and the history shows a modest average. The share
should grow once wide rollout changes become rarer and small edits dominate. `problems.ts`
alone changed in 22 commits since the baseline.

The same closure feeds the matching source hash (`matching.ts` 556–558 and 568–570), so type
files reachable from `spec.ts` also force a complete rematch. No document describes this as
intended, and the code has a precedent for the alternative: `coverage-identity.ts` (104–109)
hashes the extracted view-to-problem-type projection, not the bytes of `problems.ts`.

- **Step 1, non-intrusive:** add a work counter for images that are affected only through
  type-only roots. It measures the saving on real runs before anything else changes.
- **Step 2:** classify a file as runtime-inert by a conservative syntactic rule and drop inert
  files and type-only edges from the closure. Details and the contract impact are in
  [08](08-intrusive-options.md) I1.
- **Gain:** from 4,884 images to 44 in the clean case; 17% of rendered images over the twelve
  historical runs.
- **Kind:** step 2 is intrusive once. The closure change alters pair inputs, so adopting it
  costs one full render with identical pixels and one full rematch.

## D2 · `--affected` says "clean" after a harness change

**Checked, and confirmed by the verifier.** The clean-exit check in
`src/lib/development-observation.ts` (168–178) inspects only authored roots: the selected
spec, `src/generators`, `src/visuals/views` and the icons, plus the files already recorded as
graph inputs. Only 15 of the 100 non-test `src/lib` files are graph inputs.
`GENERATION_PIPELINE_VERSION` lives in `src/lib/dataset-manifest.ts`. Bumping it, or changing
any other machinery, is invisible to an unscoped `--affected` run, which prints "Development
delta: clean" and exits. The host check before Docker starts and live validation use the same
shortcut.

The documentation places machinery outside automatic identity on purpose and asks the engineer
or agent to pass `--rebuild-graph`. Nothing in the code reminds them. No code path prints a
rebuild hint.

A guard would be cheap and would leave identity untouched:

- Hashing all 152 non-test harness files (1.38 MB) takes 26 ms.
- `inspectGitInputObservation` already lists every path changed since the last observation and
  then drops those that are not inputs. The harness paths are in that list at no extra cost.
- `resolveGraphExecutionMode` already escalates to reconstruction when an external identity
  changes, which is how ontology provenance works today.

- **Step 1:** define the machinery set once, as the import closure of the generation and
  validation scripts minus the files that are already graph inputs. Record one digest of it in
  the development observation. When it differs, report "pipeline machinery changed", name the
  files, suggest `--rebuild-graph`, and do not exit as clean.
- **Step 2, optional:** feed the digest into the external identity, so that `--affected`
  escalates to the same reconstruction path an ontology change uses. Reconstruction still
  executes only the changed closure.
- **Kind:** non-intrusive; no key or schema of a published artifact changes. **Effort:** S.

## D3 · Every publication writes a full 51 MB manifest, a third of it unread or blank

**Checked in part; confirmed by the verifier.** A generation file is written for every
publication, including those that change no image.

- `last_execution` occupies 8.4 MB. Its only readers are its own type and writer and one log
  line in `generate-dataset.ts` (795) that prints a count from the manifest it has just built.
  (Checked.) It stores the same node set three times, as `affected_nodes`, `rebuild_nodes` and
  `schedule`.
- The file is pretty-printed; indentation accounts for 23% of its bytes.

`DOCS.md` requires a complete immutable manifest per publication. It says nothing about
formatting or about the execution record.

- **Proposal now:** write compact JSON. **Proposal at the next schema bump:** move the
  execution plan to a small sidecar log and store its node set once
  ([08](08-intrusive-options.md) I2).
- **Gain:** about a third fewer bytes per generation (51 MB to about 33 MB), on a store whose
  manifests hold 4.3 GB.
- **Kind:** compact output is non-intrusive; removing the field touches the manifest schema.

## D4 · Rendering creates a browser context for almost every small batch

**Confirmed by the verifier; the saving is not measured because canonical generation was not
timed.** `renderSamples` in `generate-dataset.ts` (207–235) opens up to `concurrency` new
contexts and pages for every (module, split) batch, and each page navigates on its own. Batches
run strictly one after another. Preflight has already navigated to every view once and
discarded the page.

From the stored shards: 287 batches, median size 6 rows, 184 batches with at most 8 rows. A
full run therefore creates about 1,560 contexts and performs at least 1,570 navigations that
wait for network idle, plus 337 preflight navigations, to render 337 distinct views. Waiting
for network idle needs 500 ms of silence, so 287 serial batches carry a floor of about 2.4
minutes of idle time. Each sample also waits a fixed 60 ms. The existing sort by view helps
only the roughly 57 large batches.

This matters for full runs, graph resets and wide deltas. A one-view delta pays three
navigations and is dominated by container start-up.

- **Step 1, S:** add work counters for contexts created, navigations, navigation time and
  per-sample time, so that the split is measured and not estimated.
- **Step 2, M:** generate all samples first, as today, then render one run-wide queue ordered
  by view with workers that keep one context and page for the whole run. Hand the preflight
  pages to the workers.
- **Acceptance test, built into the store:** shard keys include every image digest, so a
  second full run after the change must write zero shards.
- **Kind:** non-intrusive if pixels stay identical.

## D5 · Staging happens on the slow bind mount

**Confirmed by the verifier.** The container copies the sources off the Windows bind mount for
speed, but the staging directory is under `out/`, which is linked back to the host. Each image
is written to the mount, read again for its digest, and copied once more into the shard stage.

- **Proposal:** stage on the container file system and move finished shards to `out/` once.
- **Kind:** non-intrusive. **Effort:** S–M.

## D6 · The "request-local" source index is created several times per run

**Confirmed by the verifier.** `ModelSourceIndex` is constructed separately by the catalog
loader, by every `buildDatasetManifest` call, by coverage and by two audits. The manifest's
instance is created without counters, so the largest closure walk of a run does not appear in
the work-counter line. `SourceSymbolIndex` is a second parse cache with a narrower resolver
table. `DOCS.md` states that a request-local index digests overlapping dependencies once.

Two things are deliberate and stay: the catalog's index excludes assets because only specs
are matching roots, and the two manifest builds per run are different work (planning against
existing rows, then publication against the rendered candidate).

- **Proposal:** pass one request-scoped index through catalog loading and both manifest builds,
  with asset edges as a query option. Pass the counters. Let `SourceSymbolIndex` use the same
  resolver and file text.
- **Gain:** modest. Reading and parsing all 1,553 TypeScript graph inputs once takes about
  0.6 s, so the saving is 1–2 s per run that is not answered by the observation shortcut. The
  larger value is one resolver table and counters that match the documentation.
- **Kind:** non-intrusive. **Effort:** S.

## D7 · A second freshness mechanism sits beside the graph

**Reported; not examined by the verifier.** Each pair entry stores `input_hash` and
`content_hash`. `datasetFreshnessIssues` compares them before the graph delta is computed,
although the same inputs are already nodes of the graph. History chapter 001 warns against
exactly this: a second invalidation mechanism weakens the single account of causality.

- **Proposal:** remove the entry-level comparison at the next manifest schema bump
  ([08](08-intrusive-options.md) I2).

## D8 · Plan re-validation per draw: real, and not worth optimising

**Partly confirmed by the verifier.** `validateGenerationPlan` runs three times per attempt,
plus three to four times per duplicate candidate. The verifier estimates about 0.3 ms per
attempt: a few seconds against full runs that the store records at 820–960 s. Leave it.

## D9 · `buildDatasetManifest` is one 590-line function

**Partly confirmed by the verifier.** Lines 405–993 of `dataset-manifest.ts` build ontology
nodes, capability nodes, pair and match nodes, entries, image and VQA keys, shards, asset and
coverage nodes, and the observation. The seams between these node families are real.

The `semanticSnapshots` fallback inside it (lines 518–563, 46 lines) is dead: no caller passes
the option.

- **Proposal:** delete the dead fallback now. Later, one builder per node family behind the
  same entry point, as a pure refactor. Check first that a test pins the complete graph for a
  fixture, since the verifier did not find out whether one exists.
- **Kind:** non-intrusive. **Effort:** M.

## Looked at and found sound

- **The two observation fast paths.** `git-observation.ts` is already the one primitive behind
  both. What remains is a hard-coded `src/spec/ccss/` in the coverage variant.
- **Manifest parse cost.** 0.1–0.3 s; a database would not pay for itself.
- **Git object IDs as content hashes.** Listing the index takes about 230 ms for 3,254 files;
  hashing the same bytes in Node is already cheaper.
- **A persisted catalog snapshot.** Not needed once [04](04-gates-and-cli.md) G4 and G6 remove
  most of the loading cost.
