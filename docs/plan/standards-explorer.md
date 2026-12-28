# Standards explorer performance and interface

**Implemented on the feature branch.** The explorer keeps Vite, React, Tailwind,
Zustand and the existing snapshot formats. See the [explorer guide](../harness/standards-explorer.md)
for current behavior and the [module boundary](../harness/module-dependencies.md) for the browser reader.

## Measurements after each phase

Median milliseconds from three fresh pages per build. Lower is better. The first
two columns time navigation to the first list and to the list with the released
revision visible. The remaining columns measure interactions once the index has loaded.

| Build | First list | With evidence | Open High School | Select first card | Search for `a` |
| --- | ---: | ---: | ---: | ---: | ---: |
| Baseline `c1ae6b7a` | 273 | 779 | 2,375 | 2,392 | 7,875 |
| 1 · Shared lookup `13e3bdd4` | 310 | 369 | 29 | 28 | 39 |
| 2 · Startup and imports `b1ca3d37` | 144 | 154 | 34 | 27 | 66 |
| 3 · Responsive interface `404c4424` | 113 | 132 | 36 | 30 | 63 |
| 4 · Local refresh `c5382d29` | 115 | 137 | 39 | 29 | 64 |
| Final reduction from baseline | 58% | 82% | 98.4% | 98.8% | 99.2% |

The final build met the median targets of 50 ms for selection and 100 ms each
for grade change and search. During startup the baseline evidence update blocked
the main thread for 454–491 ms. No task over 50 ms was reported during final startup.
Rendering the broad search still produced 54–60 ms tasks. These timings measure
local browser work with captured responses. Real network and device speeds vary.
The final two builds served identical browser files. Their small timing differences
illustrate run-to-run variation.

In a separate network check the local production build requested real JSON from
the public host. In three fresh Chromium sessions, Release showed the first
released card after 3,364, 360 and 352 ms. Preview opened second in each session
and took 213, 202 and 201 ms. All four requests began within 1 ms of one another.
On the slowest visit even the tiny manifest took about three seconds. These
observations include network variability and exclude downloading the site bundle.

## What changed

1. **Interactions.** The baseline Chromium profile attributed 1,614 of 1,740 CPU
   samples to rebuilding the label lookup. Searching for `a` checked 2,299 permutations
   twice, implying 4,598 builds over 2,547 groups. The [model](../../src/standards-explorer/model.ts)
   now builds a lookup once per immutable index object. Rows subscribe to their own
   selection flag and share one status calculation with the badge. The original model
   and the new one agreed on browse and search statuses, module lists and ordered
   samples across 467 leaves and 2,652 permutations. With four times the label groups
   (10,188), final medians were 36 ms, 30 ms and 60 ms respectively for the three
   interactions. The initial list with evidence took 253 ms. List windowing was unnecessary.
2. **Startup.** The [browser reader](../../src/lib/asset-index-reader.ts) keeps ontology
   and annotation validation out of the browser. The explorer's initial minified JS
   fell from 5.80 MB to 242 kB in phase 2 and 238 kB in the final build (about 74 kB gzip).
   Icons and fonts are local. In Vite development with Strict Mode, the local preview
   issued six distinct data requests once each, down from twelve. Local evidence was
   usable while the release request was still pending.
3. **Workspace.** The results viewport at 390 × 844 grew from 24 to 733 px. Browser
   checks exercised both HTML entry points, Release and Preview, legacy schema handling,
   retry, local and published samples, grade and domain filters, the High School Modeling
   task, and keyboard navigation. At 320, 390, 768 and 1,023 px, returning from details
   restored focus and scroll position. Desktop checks included 1,024, 1,280 and 1,440 px.
4. **Local refresh.** Excluding the publication timestamp alone from the coverage
   cache input reduced the median unchanged refresh from **23.329 s to 14.437 s**
   (38.1%). The observation and core stores each went from zero to three hits in
   three paired runs. The first refresh still builds a core. Changes to labels or
   sample references still miss. Failed publication preserves the previous snapshot.

## How to reproduce

The generated preview used the same coverage core and the [published index](https://coverage.edugraph.io/dataset/asset-index.json)
for dataset `v0.40.0-01` throughout. Verify the revision before comparing because
the hosted URL moves with each release. The fixture has 2,547 distinct requested
label sets and 7,400 sample references.

Build the production app and generate a fresh preview.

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

Run the actions in order. From Kindergarten open High School (192 rows), select
`A-SSE.A.1`, then enter `a` in the empty search box (384 matches). For the larger
index, append three copies of each group with distinct additional label keys.
Use the same coverage and original groups.

For refresh, alternate the previous and current local refresh entry points against
the same generated CCSS dataset with a warm image pool. The measurements used read-only
input from another worktree and isolated output directories. Each publication
hard-linked 7,364 PNGs, wrote zero duplicate image bytes and preserved the index
and coverage contents apart from timestamps. The cache hit still requires asset
selection, reading images and linking them into a new snapshot.

## Review scope

The policy inventory flagged five files. The user explicitly approved the narrower
browser import rule, unchanged reader extraction and guide updates.

- `lint/module-dependencies.config.js` and `src/lib/biome-script-imports.test.ts`
  restrict the explorer to the browser reader and test the producer boundary.
- `src/lib/asset-index.ts` re-exports the extracted reader while keeping the same
  producer checks and acceptance criteria.
- `docs/harness/module-dependencies.md` and `docs/harness/standards-explorer.md`
  document that boundary, snapshot reuse and the new UI.

No dataset identity change, rendering or Gemini calls were required.
