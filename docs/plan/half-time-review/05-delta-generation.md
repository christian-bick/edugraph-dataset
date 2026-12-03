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

## D1 · A change to a type file re-renders everything

**Checked in the code; the live-data analysis is Reported.** The import-closure walker in
`src/lib/model-source-index.ts` (lines 46–51) collects the module specifier of every import and
export declaration. It never tests whether the import is type-only; `isTypeOnly` does not occur
anywhere in `src/lib`. Pure type files therefore become source nodes of almost every module:

| File | Graph nodes that depend on it |
| --- | --- |
| `src/types/compatibility.ts`, `module-spec.ts`, `schema.ts` | 1,058 each |
| `src/types/view-spec.ts` | 684 |
| `src/types/problems.ts` | 596 |
| `src/types/generation-plan.ts`, `ml-engine.ts` | 531 each |

Six of these files contain no runtime statement at all. They cannot change a pixel.

The reviewer replayed the stored execution plans. Of the last 45 delta generations, 12 had a
pure type file among their changed roots, and all 12 re-rendered 100% of the images. In the
generation of 2026-12-02, a change of five inserted and four deleted lines inside a doc comment
in `ml-engine.ts` marked 4,884 of 4,884 images as affected. Without that root, the same plan
affects 44 images in 8 pairs. `problems.ts` alone changed in 22 commits since the baseline.

The same closure feeds the matching source hash, so type files reachable from `spec.ts` also
force a complete rematch. No document describes this as intended.

- **Proposal:** skip type-only declarations in the walker and treat files without runtime
  statements as non-inputs for rendering. Payload types still matter for matching, and that
  dependency already flows through the extracted problem-type records.
- **Gain:** removes the most frequent cause of full regeneration found in the store: about a
  quarter of recent delta runs.
- **Kind:** intrusive once. The closure change alters pair inputs, so adopting it costs one
  full render with identical pixels. See [08](08-intrusive-options.md) I1.

## D2 · `--affected` says "clean" after a harness change

**Checked.** The clean-exit check in `src/lib/development-observation.ts` (168–178) inspects
only authored roots: the selected spec, `src/generators`, `src/visuals/views` and the icons.
`GENERATION_PIPELINE_VERSION` lives in `src/lib/dataset-manifest.ts`. Bumping it, or changing
any other machinery, is invisible to an unscoped `--affected` run, which prints "Development
delta: clean" and exits.

The documentation places machinery outside automatic identity on purpose and asks the engineer
or agent to pass `--rebuild-graph`. Nothing in the code reminds them. No code path prints a
rebuild hint.

A guard would be cheap and would leave identity untouched:

- Hashing all 152 non-test harness files (1.38 MB) takes 26 ms.
- `inspectGitInputObservation` already lists every path changed since the last observation and
  then drops those that are not inputs. The harness paths are in that list at no extra cost.
- `resolveGraphExecutionMode` already escalates to reconstruction when an external identity
  changes, which is how ontology provenance works today.

- **Proposal, step 1:** print a warning that names the changed harness files and suggests
  `--rebuild-graph`, and exit non-zero from the "clean" shortcut in that case.
- **Proposal, step 2, optional:** escalate automatically to reconstruction. It still executes
  only the changed closure.
- **Kind:** non-intrusive; no key or schema changes. **Effort:** S.

## D3 · Every publication writes a full 51 MB manifest, a fifth of it never read

**Checked in part.** A generation file is written for every publication, including those that
change no image.

- `last_execution` occupies 8.4 MB. Its only readers are its own type and writer and one log
  line in `generate-dataset.ts` (795) that prints a count from the manifest it has just built.
  (Checked.) It stores the same node set three times, as `affected_nodes`, `rebuild_nodes` and
  `schedule`.
- The file is pretty-printed; indentation accounts for 23% of its bytes.

- **Proposal now:** write compact JSON. **Proposal at the next schema bump:** move the
  execution plan to a small sidecar log and store its node set once
  ([08](08-intrusive-options.md) I2).
- **Gain:** about 40% fewer bytes per generation, on a store that holds 4.3 GB.
- **Kind:** compact output is non-intrusive; removing the field touches the manifest schema.

## D4 · Rendering creates a browser context for almost every small batch

**Reported; the saving is not measured because canonical generation was not timed.**
`renderSamples` in `generate-dataset.ts` (207–235) opens up to `concurrency` new contexts and
pages for every (module, split) batch, and each page navigates on its own. Batches run strictly
one after another. Preflight has already navigated to every view once and discarded the page.

From the stored shards: 287 batches, median size 6 rows, 184 batches with at most 8 rows. A
full run therefore creates about 1,560 contexts and performs at least 1,570 navigations that
wait for network idle, plus 337 preflight navigations, to render 337 distinct views. Each
sample also waits a fixed 60 ms.

- **Proposal:** one pool of pages for the whole run, fed from a queue ordered by view across
  modules, and reuse of the preflight pages.
- **Risk:** pixel determinism. Pages are already reused inside a batch, so this extends an
  existing practice. A byte-identical full run and `report:churn` are the acceptance test.
- **Kind:** non-intrusive if pixels stay identical. **Effort:** M. Time one run first.

## D5 · Staging happens on the slow bind mount

**Reported.** The container copies the sources off the Windows bind mount for speed, but the
staging directory is under `out/`, which is linked back to the host. Each image is written to
the mount, read again for its digest, and copied once more into the shard stage.

- **Proposal:** stage on the container file system and move finished shards to `out/` once.
- **Kind:** non-intrusive. **Effort:** S–M.

## D6 · The "request-local" source index is created several times per run

**Reported.** `buildDatasetManifest` is called up to three times per run
(`generate-dataset.ts` 708, 813, 932), and each call creates a new `ModelSourceIndex`. The
model catalog creates another one. `DOCS.md` states that a request-local index digests
overlapping dependencies once. There are also two independent import walkers,
`ModelSourceIndex` and `SourceSymbolIndex`, with different resolution tables.

- **Proposal:** create one index per run and pass it through; merge the two walkers.
- **Kind:** non-intrusive. **Effort:** S.

## D7 · A second freshness mechanism sits beside the graph

**Reported.** Each pair entry stores `input_hash` and `content_hash`.
`datasetFreshnessIssues` compares them before the graph delta is computed, although the same
inputs are already nodes of the graph. History chapter 001 warns against exactly this: a second
invalidation mechanism weakens the single account of causality.

- **Proposal:** remove the entry-level comparison at the next manifest schema bump
  ([08](08-intrusive-options.md) I2).

## D8 · Plans are re-validated on every draw

**Reported; cost not measured.** `validateGenerationPlan` normalises the complete plan and
computes two digests. It runs several times per draw: on resolution, on sampling and on
binding. `fingerprintDraw` runs inside the duplicate check for every attempt and again for the
accepted draw.

- **Proposal:** validate a plan once per plan hash, and keep the accepted attempt's
  fingerprints.
- **Kind:** non-intrusive. **Effort:** S.

## D9 · `buildDatasetManifest` is one 590-line function

**Reported.** Lines 405–993 of `dataset-manifest.ts` build ontology nodes, capability nodes,
pair and match nodes, entries, image and VQA keys, shards, asset and coverage nodes, and the
observation. The seams between these node families are real.

- **Proposal:** one builder per node family behind the same entry point, as a pure refactor
  protected by the existing 1,100-line test file.
- **Kind:** non-intrusive. **Effort:** M.

## Looked at and found sound

- **The two observation fast paths.** `git-observation.ts` is already the one primitive behind
  both. What remains is a hard-coded `src/spec/ccss/` in the coverage variant.
- **Manifest parse cost.** 0.1–0.3 s; a database would not pay for itself.
- **Git object IDs as content hashes.** Listing the index takes about 230 ms for 3,254 files;
  hashing the same bytes in Node is already cheaper.
- **A persisted catalog snapshot.** Not needed once [04](04-gates-and-cli.md) G4 to G6 remove
  most of the loading cost.
