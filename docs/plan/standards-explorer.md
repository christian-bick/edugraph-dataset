# Standards explorer performance and interface plan

**Proposed work.** Keep the single-page explorer, Vite, React, Tailwind and Zustand.
Start by building the sample lookup once per index. A Chromium profile of opening
High School attributed 1,614 of 1,740 CPU samples (93%) to rebuilding this lookup.
The [explorer guide](../harness/standards-explorer.md) owns the snapshot and release contracts.

## What users wait for

At commit `c1ae6b7a`, the generated preview has 467 leaves and 2,652 competency
permutations. The [released index](https://coverage.edugraph.io/dataset/asset-index.json)
identified itself as `v0.40.0-01`, with 2,547 distinct requested label sets and 7,400
sample references. The artifact at that URL changes on deployment. Pin the revision
when repeating the comparison.

| Action in sequence | Cards | With released index, median of three runs | Index unavailable, one control run |
| --- | ---: | ---: | ---: |
| Open High School from Kindergarten | 192 | 2,375 ms | 28 ms |
| Select the first card, `A-SSE.A.1` | 192 | 2,392 ms | 21 ms |
| Enter `a` into an empty search box | 384 | 7,875 ms | 35 ms |

These are local interaction measurements. The control returned HTTP 503 for the index,
so it skips evidence checks. It shows where to investigate and cannot predict the final speed.
The median first list appeared at 273 ms, followed by the released revision at 779 ms.
One long main-thread task of 454–491 ms accompanied the initial evidence update.

**How to repeat.** Build the production app and generate a fresh preview.

```sh
npm run build -- --outDir ../temp/explorer-analysis/build
npm run generate:standards-explorer -- --output-dir=temp/explorer-analysis/preview --channel=preview --rebuild-graph
```

In Playwright, serve the built root at a non-localhost test origin with `?view=preview`. Fulfil the
three preview responses and released index from disk and block external requests.
Use fresh pages in headless Chromium (148 here), 1440 × 900, without CPU throttling.
Wait for the release revision, then measure from each captured click or input event
through two animation frames, verifying the resulting count and selection. Record
long tasks and profile a separate run. Check real network timing separately.

## Implementation order

### 1. Remove repeated work from interactions

[The model](../../src/standards-explorer/model.ts) checks each implemented permutation
with `findReleasedSamples` (lines 52–56 and 150–155). Each call to
[`assetIndexSampleMap`](../../src/lib/asset-index.ts) (lines 144–145) rebuilds the entire
map, sorting and encoding every label set. [StandardCard and CoverageBadge](../../src/standards-explorer/App.tsx)
both ask for the same status (lines 539–545 and 605–644). For `a`, the two checks
across 2,299 permutations imply 4,598 map builds and 11.7 million group key calculations
for one render. Every card also subscribes to the selected ID.

- [ ] In the browser model, cache a read-only lookup per immutable, validated index
  object. Reuse it for status, module badges and permutation samples. A new index after
  refresh must get a new lookup even when its revision string is unchanged.
- [ ] Compute a card's status once and pass it to the badge. Keep the existing browse
  and search status rules distinct. Subscribe each standard and task card to its own
  selected boolean. Memoize cards with stable inputs so unaffected siblings can skip rendering.
- [ ] Test one map build per index, replacement and source switching. Compare statuses
  and sample order before and after the change. Preserve exact canonical matches for
  **every** implemented permutation, separate question and solution rows, and deduplication
  by split and file path when combining groups.
- [ ] Repeat the timing table before changing the layout. Search currently examines
  737 nodes, of which 385 are searchable standards. If rendering still exceeds the targets below, profile
  the remaining cost, defer expensive result updates while keeping input immediate,
  and consider windowing only if mounting the list dominates.

### 2. Make startup independent of slow services

The [startup effect](../../src/standards-explorer/App.tsx) (lines 1271–1280) waits
for coverage, then released assets, then local assets. In a Vite development run with
fixture responses and `?assets=local`, holding the released request delayed both local
index requests. Strict Mode started the status, coverage and index requests twice.

- [ ] Have [the store](../../src/standards-explorer/store.ts) share in-flight requests
  per resource and snapshot. Start the released baseline independently. Once local
  status permits, start coverage and the selected local index concurrently. Keep the
  existing parallel coverage reads. Ignore stale successes and failures after a switch
  or refresh, including a return to the same source. Clear failed requests for retry.
- [ ] Keep browsing available during sample loading and errors. Indicate pending or
  unavailable evidence separately from confirmed Ready and Released results. Test
  delayed responses, failure, retry and refresh while navigating.
- [ ] Inspect browser imports from `model.ts` and `store.ts` through `src/lib/asset-index.ts`.
  The built root loads a 5.74 MB JavaScript chunk (352 kB gzip) containing both generated
  ontology data and React DOM. Separate browser-safe types, guards, label keys and URL
  helpers from producer-only validation and ontology imports. Compare total entry bytes
  and execution time after rebuilding. Replace the external blocking icon stylesheet
  in both HTML entries with local icons. Keep sample PNGs loaded on demand.

The index is 3.57 MB decoded and about 143 kB gzipped. Retain the current JSON format
unless a network trace after these changes justifies a smaller evidence summary.

### 3. Make the workspace usable across screen sizes

At 390 × 844, the stacked panels left just 24 px of height for the initial results
in the browser test. Pressing Enter on `A-SSE.A.1a` selected its parent `A-SSE.A.1`.

- [ ] Split the large [App](../../src/standards-explorer/App.tsx) by responsibility.
  Keep the shell and source controls, navigation, results, details, task backlog and
  sample viewer independently testable. Give Tailwind semantic surface, text, focus
  and status colors in [explorer styles](../../src/standards-explorer/styles.css).
- [ ] Keep three panes on wide screens with flexible side widths. At narrow widths,
  prioritize a full-width results list, put filters in a drawer and open details
  with a Back action that restores list position and focus. Keep search, result count
  and source visible. Label search as global and clear stale text when leaving search.
- [ ] Use separate native controls for parent and child rows, visible keyboard focus,
  and text alongside status colors. Exercise Enter, Space, Escape, preview arrow keys,
  dialog focus return and scrolling at phone, tablet and desktop widths.

### 4. Verify the separate local refresh cost

[Refresh](../../src/scripts/refresh-local-explorer.ts) hashes the full asset index
at line 48. Its freshly generated timestamp changes the digest even for identical
evidence. The digest participates in both [observation](../../src/lib/coverage-observation.ts)
and [coverage core](../../src/lib/coverage-identity.ts) keys. This finding comes from
the code and a timestamp-only digest comparison. Full local refresh time is unmeasured.

- [ ] Time two identical refreshes with generated data. If the second misses, exclude
  only volatile generation time from the local cache input while retaining snapshot
  provenance. Verify warm reuse, invalidation on a changed sample or label set, and
  preservation of the last good snapshot on failure. Browsing must never read live `out/`.

## Verification and rollout

Ship each stage separately. Proposed targets on the same fixture are median selection
under 50 ms, grade change and broad search each under 100 ms, and no evidence update
blocking the main thread for over 100 ms. Report timings alongside deterministic tests
for lookup builds and request counts. Repeat with a larger synthetic index to check
that unrelated label groups add work only when the index changes.

Run the model, store and asset-index tests, a production build, Playwright flows and
`npm run check:affected` against the branch base. Verify both HTML routes, production
Release and Preview, local Released and Local, `?view=preview`, `?assets=local`, and legacy
schema 2 on Release only. Keep schema 4 support in both channels.

The first stage can stay inside the explorer. Before changing the shared asset-index
validator module, its tests or other protected paths, follow the
[policy review procedure](../harness/checks.md#human-approval-for-policy-changes).
This plan changes no approval rules, deployment workflows or dataset artifacts.
