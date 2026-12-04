# 05 · Remaining potential in graph-based delta generation

Evidence levels are defined in the [index](README.md). The baseline figures come from the
CCSS store under `out/.dataset-store/dataset-ccss/` as it stood during the December 3 review.
Implementation notes describe the changes in [PR #8](https://github.com/christian-bick/edugraph-dataset/pull/8).

## Review baseline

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

## D1 · An edit to a type file re-renders everything

**The mechanism is Checked. The history is Measured on every stored plan. Two verifiers
examined the fix and refuted its first form for `problems.ts`.**

Two mechanisms carry a type file into every pair:

- **Source nodes.** The import-closure walker in `src/lib/model-source-index.ts` (lines 38–63)
  collects the module specifier of every import and export declaration. It never tests whether
  the import is type-only; `isTypeOnly` does not occur anywhere in `src/lib`. Type files
  therefore become source nodes of almost every module.
- **Capability hashes.** The capability hash of a generator or view includes the bytes of
  everything its `spec.ts` imports (`model-catalog.ts` 81; `matching.ts` 558 and 570). The
  match hash includes both capability hashes (`matching.ts` 589). An edit to a type file
  therefore changes capability nodes, then match nodes, then pairs, then images.

Seven files under `src/types/` without a single runtime statement carry 4,832 of the 24,030
file-to-node edges in the live graph:

| File | Graph nodes that depend on it |
| --- | --- |
| `compatibility.ts`, `module-spec.ts` | 1,058 each |
| `view-spec.ts` | 684 |
| `problems.ts` | 596 |
| `generation-plan.ts`, `ml-engine.ts` | 531 each |
| `generator-spec.ts` | 374 |

None of the seven contains code that runs, so none can change a pixel. `schema.ts` has the
same reach but contains runtime code, so it remains a legitimate input.

### What the stored plans show

**Measured.** The store holds 183 delta generations. Together they re-rendered 217,837 images.

| | Runs | Images re-rendered |
| --- | --- | --- |
| All delta generations | 183 | 217,837 |
| A type file among the changed roots | 79 | 190,252 (87% of all) |
| … of which `problems.ts` | 75 | 176,944 |
| … explained by the other changes in those 79 runs | | 29,085 |

- Every one of the 79 runs re-rendered the whole dataset. In 66 of them the other changes
  explain less than a tenth of the images. In 8 they explain at least nine tenths.
- Type-file edits alone therefore account for about 161,000 re-rendered images: 74% of all
  image rendering the store records.
- The typical trigger is a new module. On 2026-10-22 and 2026-10-23, 28 runs each re-rendered
  all 2,300 to 2,800 images while the catalog grew from 139 to 172 generators. The commits of
  those days are module implementations, and each of them also edits `problems.ts`. The file
  changed in 284 commits, 22 of them since the baseline.
- Since the baseline the picture is more mixed: 7 such runs re-rendered 26,012 images, and the
  other changes explain 14,060 of them. Three of the seven would have been full runs anyway.
- The cleanest case is the generation of 2026-12-02. An edit of five inserted and four deleted
  lines inside a doc comment in `ml-engine.ts` re-rendered 4,884 of 4,884 images. The other
  changes in that run explain 30.

The replay removes three kinds of changed roots from each plan and follows the remaining ones
through the stored graph: the type files themselves, capability nodes whose only changed
dependencies are type files, and match nodes whose target and module pair did not change. A
control supports the attribution: at least half of all generator capabilities changed in 69 of
the 75 runs with `problems.ts`, and in 4 of the 108 runs without it.

The 161,000 images are an upper bound on what a fix saves. An edit that adds a type to a union
legitimately changes the matching of every view that accepts that union.

### Why the first proposal was wrong for `problems.ts`

**Established by two verifiers.** The first version of this review proposed to classify the
seven files as runtime-inert and drop them from the closures. For six of them that is sound: no
harness code reads their source text. `problems.ts` is different. It is data:

- `src/lib/type-parser.ts` (23–78 and 172–186) reads the file as source text at run time. The
  `ViewTypeMap` and the membership of each alias and union decide which generator–view pairs
  exist.
- Only the type names are hashed (`matching.ts` 559 and 571; `coverage-identity.ts` 108–116).
  Membership has no node of its own.
- The bytes of `problems.ts` in the closures are therefore the only carrier of that data. They
  make the file a graph input, which is the only reason the development observation watches
  it. They sit in the matching closures of 60 generator specs and 7 view specs, which sends
  an edit back to the full planner (`generate-dataset.ts` 599–611). And they sit in the
  coverage closure (`coverage-identity.ts` 85 and 98–101).

After the first proposal, widening a union (for example `AlgebraicStatementProblem` at
`problems.ts` 5014), narrowing one, or re-pointing a `ViewTypeMap` entry would be reported as
"clean" by `--affected`. The result would be a stale matching index, missing or surplus
samples, and stale coverage. History chapter 001 ranks exactly this, a false cache hit, above
an avoidable miss.

### Proposal

- **Step 1, non-intrusive:** add a work counter for images that are affected only through type
  files. It confirms the figures above on future runs.
- **Step 2:** give problem-type membership an identity of its own: the accepted problem types
  in the view capability hash, and the parsed projection of `problems.ts` as an observed input
  and in the coverage digest.
- **Step 3:** only then classify files as runtime-inert by a conservative syntactic rule and
  drop them and type-only edges from the closures that feed rendering and matching.
- Details, the safety argument and the contract impact are in [08](08-intrusive-options.md)
  I1.
- **Gain:** up to 74% of the image rendering the store records. In the clean case, 30 images
  instead of 4,884.
- **Kind:** steps 2 and 3 are intrusive once. Capability hashes and pair inputs change, so
  adopting them costs one full render with identical pixels and one full rematch.

Not examined: a capability change re-renders every image of its pairs even when the recomputed
match plan is identical, because match nodes hash their inputs and not their result. How much
of the saving survives a legitimate membership change depends on this.

**Step 1 implemented (#5).** `dataset.images_affected_only_by_type_files`
reports how many existing images a pre-render delta reaches only from the seven paths in D1.
It checks edges from both snapshots, counts derived capability and match hashes through their
inputs when their dependencies are intact, and keeps structural changes and changes to admitted
plan contents as independent causes. The diagnostic uses the same plan that selects render
work. The planned canonical generation will record the updated machinery baseline.

A read-only replay of the December 2 CCSS delta reproduced all 81 recorded changed roots
and 4,884 affected images. The counter attributed 4,854 images to the measured paths,
matching the review's estimate. A simulated edit to only `ml-engine.ts` on the same graph
attributed all 4,884 images. Counting took about 60–80 ms per case on the review machine.

A follow-up probe on the baseline confirmed a conservative undercount for `ViewTypeMap` edits. Only seven
of the 342 stored view capabilities had an edge to `problems.ts`. In a simulated map edit,
4,884 images were affected and 4,882 counted. Simulating a concurrent `compatibility.ts` edit
provided the missing path for the other two. The follow-up tests pin the capability safeguards
and traversal of both graph versions.

**Steps 2 and 3 implemented (#8).** Matching and coverage hash the parsed membership data, and
the relevant source closures omit runtime-inert type files and type-only edges. Generation records
the membership it actually matched, so an edit during the run can reach the next plan. See
[I1](08-intrusive-options.md#i1--stop-type-file-edits-from-re-rendering-the-dataset) for the read-only
comparison and the pending canonical acceptance check.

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

**Implemented (#1).** The manifest records a machinery baseline independently of Git. A changed
or missing baseline stops development reuse and calls for an explicit full-scope `--rebuild-graph`.
An ambiguous Git observation falls back to graph planning. For files that serve as both machinery
and graph inputs, and for render configuration outside the tracked closure, use the identity bump
or reset documented under [development no-op detection](../../harness/dataset-identity.md#specs-and-the-union-dataset).

## D3 · Every publication writes a full 51 MB manifest, a third of it unread or blank

**Checked in part; confirmed by both verifier passes.** At the review baseline, every publication
wrote a new generation file, including those that changed no image.

- `last_execution` occupies 8.4 MB. Its only readers are its own type and writer and one log
  line in `generate-dataset.ts` (795) that prints a count from the manifest it has just built.
  (Checked.) It stores the same node set three times, as `affected_nodes`, `rebuild_nodes` and
  `schedule`, and `causes` and `reuse_nodes` list node IDs once more.
- The file is pretty-printed; indentation accounts for 23% of its bytes.

`DOCS.md` requires a complete immutable manifest per publication. It says nothing about
formatting or about the execution record.

- **Proposal now:** write compact JSON. **Proposal at the next schema bump:** move the
  execution plan to a small sidecar log and store its node set once
  ([08](08-intrusive-options.md) I2).
- **Gain:** about a third fewer bytes per generation (51 MB to about 33 MB), on a store whose
  manifests hold 4.3 GB.
- **Kind:** compact output is non-intrusive; removing the field touches the manifest schema.

**Implemented (#7 and #9).** New schema 10 generations publish compact JSON for the manifest and
its separate execution log. The codec stores each node ID once. The existing flat generations
remain readable. The CCSS read-only projection measured 33.26 MB for the whole bundle. See
[I2](08-intrusive-options.md#i2--consolidate-the-generation-manifest-at-the-next-schema-bump) for
the migration and damaged-log recovery behavior.

## D4 · Rendering creates a browser context for almost every small batch

**Confirmed by the verifier; the saving is not measured because canonical generation was not
timed.** Before pooling, `renderSamples` in `generate-dataset.ts` opened up to `concurrency` new
contexts and pages for every (module, split) batch, and each page navigated on its own. Batches
ran strictly one after another. Preflight navigated to every view once and discarded the page.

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

**Implemented (#22).** The counters landed first. The pool then retained the last loaded page on each preflight worker,
grouped work by view for the full run, and preserved the existing screenshot and readiness waits.
The native Playwright 1.60 Chromium replay compared 16 recorded CCSS draws from four views and
six original module/split batches. All PNGs matched byte for byte with one and two workers, including
cards from 384 to 3,362 pixels tall. With two workers, preflight plus rendering used 2 contexts and
2 pages instead of 14 and 16, and made 6 navigations instead of 20. Follow-up tests cover page
diagnostics, preflight failures, page replacement and worker failure. The [canonical rollout](08-intrusive-options.md#one-rebuild-not-four)
will measure the full render, shard reuse and VQA cache churn after review.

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

## D7 · The VQA freshness gate compares the same inputs twice

**Partly confirmed by the second verifier, which corrected the framing.** Each pair entry
stores `input_hash` and `content_hash`. `datasetFreshnessIssues` (`dataset-manifest.ts`
1136–1196) compares them, and then compares the graph. Its only caller is the VQA freshness
gate in `validate-dataset.ts` (443), which `DOCS.md` documents. Generation never consults it.

The first version of this review called this a second invalidation mechanism. It is not: it
does not decide what is rebuilt. It is a second comparison of inputs that are already graph
nodes, and the two halves are not equivalent. The entry half catches two cases that the graph
half misses: an orphan entry that is still in the manifest, and a pair whose rows have all
disappeared.

- **Proposal now:** make the graph half report removed pair nodes and pairs that lost all
  their rows.
- **Proposal at the next schema bump:** drop the entry-level `input_hash` and `content_hash`
  and keep the header checks and a row-presence check ([08](08-intrusive-options.md) I2). The
  manifest schema was 9 at the review baseline. Eight assertions in `dataset-manifest.test.ts`
  read the entry hashes at that point.
- **Kind:** the first part is non-intrusive; the second touches the manifest schema.

**Implemented (#9).** The graph gate now reports removed render nodes and pairs, pairs with no
rows, and orphan rows. Scoped generation rejects removed render work outside its selection.
Validation can recover a deleted module's path from its own stored `spec.ts` edge. Schema 10 drops
the entry-level hashes after these checks, while keeping row counts and renderer identity.

## D8 · Plan re-validation per draw: real, and not worth optimising

**Partly confirmed by the verifier.** `validateGenerationPlan` runs three times per attempt,
plus three to four times per duplicate candidate. The verifier estimates about 0.3 ms per
attempt: a few seconds against full runs that the store records at 820–960 s. Leave it.

## D9 · `buildDatasetManifest` is one 589-line function, and no test pins its graph

**Partly confirmed by both verifier passes.** Lines 405–993 of `dataset-manifest.ts` build
ontology nodes, capability nodes, pair and match nodes, entries, image and VQA keys, shards,
asset and coverage nodes, and the observation. The seams between these node families are real.

The `semanticSnapshots` fallback inside it is dead: no caller passes the option. It consists of
lines 518–563, the option itself at 420–422 and 439, and the branch at 444–450.

No test pins the complete graph. The fixture in `dataset-manifest.test.ts` (845–948) already
produces every node kind, but the assertions are selective. Among the edges that nothing
asserts are the dependencies of coverage records (945–950), the edge from a module pair to the
matching policy (721–730) and the shard hash (916–926).

- **Proposal:** delete the dead fallback now. Before any split, add a golden snapshot of the
  fixture's complete graph: node IDs, kinds, hashes and dependencies. Then extract one builder
  per node family behind the same entry point, as a pure refactor against that snapshot.
- The same snapshot is the safety net for the closure change in D1.
- **Kind:** non-intrusive. **Effort:** S for the snapshot, M for the split.

**Ranked item #6 implemented on `feat/review-fixes`.** The manifest fixture pins its complete
[dependency graph](../../../src/lib/fixtures/dataset-manifest.graph.json) as canonical JSON.
It captures all 39 nodes across 19 kinds, 95 direct edges, input and output identities, and
the matching index. The baseline was captured before removing `semanticSnapshots`. The same
golden passes on Windows and Linux with the installed ontology as the sole snapshot source.
Removing the coverage record's asset-index edge in a temporary copy triggered a snapshot
mismatch. The builder extraction remains a separate refactor.

## Looked at and found sound

- **The two observation fast paths.** `git-observation.ts` is already the one primitive behind
  both. What remains is a hard-coded `src/spec/ccss/` in the coverage variant.
- **Manifest parse cost.** 0.1–0.3 s; a database would not pay for itself.
- **Git object IDs as content hashes.** Listing the index takes about 230 ms for 3,254 files;
  hashing the same bytes in Node is already cheaper.
- **A persisted catalog snapshot.** Not needed once [04](04-gates-and-cli.md) G4 and G6 remove
  most of the loading cost.
