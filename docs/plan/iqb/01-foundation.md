# Sources, coverage and the explorer

[Adoption plan](README.md) · [Research](research.md) · [Content rollout](02-content.md)

## 1. Sources and identity

**Completed from `516ff2b4`.** See the [CCSS baseline and measurements](ccss-baseline.md),
[registry](../../../src/lib/standards-registry.ts), [accepted source](../../../data/standards/kmk.json)
and [update procedure](../../harness/standards-explorer.md#kmk-content-source).
All 205 terminal URIs, notations and applicability values matched the crosswalk in order.
The inventory includes 24 repeated ESA/MSA wordings with distinct identities, four primary
cross-links and 35 common plus 12 additional AHR requirements. Online and offline dry runs
agreed. Repeated offline imports were byte-identical. The CCSS comparison reproduced the
same semantic fingerprints and the existing Modeling warning.

**Deliverable.** A repeatable source update and a common description of a standard’s hierarchy. This phase leaves generation inputs and published CCSS files stable.

### 1A. Capture the baseline

- Record the Git SHA, pinned ontology and dataset release, CCSS tree digest, coverage manifest and asset-index revision. Capture the exact source leaf IDs by grade and high school category, dispositions, backlog package identities, normalized requested label sets, matched pairs and missing-evidence report. Keep counts of leaves, definitions, permutations and samples separate.
- Rebuild CCSS coverage using [the explorer commands](../../harness/standards-explorer.md). Compare semantic fields across runs, allowing publication metadata to vary. Include the Modeling category, nested substandards, mixed exclusions, equivalences, partial and analysis-needed fixtures. Use a legacy Release fixture and a current Preview fixture.
- Record cold startup, broad search, row selection and unchanged local refresh under the conditions in the [explorer history](../../history/017-standards-explorer.md). Keep the results for Phase 2. Capture temporary artifacts under a task directory in `temp/`.

### 1B. Separate the source model from CCSS conventions

Start at [standards-source.ts](../../../src/lib/standards-source.ts), [the browser types](../../../src/standards-explorer/types.ts) and [spec-catalog.ts](../../../src/lib/spec-catalog.ts). Introduce a small registry of supported standards and dimensions. Each entry describes its module, source adapter, display name, enabled hierarchies and default selection. Derive union membership separately from the module metadata.

| Record | Proposed information | Why |
|---|---|---|
| Standard and dimension | Stable standard key, `content` or later `processes`, ordered roots and default root | Old snapshots and omitted dimension selections resolve to CCSS Content for the existing standard. |
| Source node | Local ID, original URI or source ID, display notation, English description, kind, ordered children, parent and any secondary relationships | Preserve source order and variable depth. Store a cross-reference once without counting another leaf. |
| Applicability | Edition, stage, course level, alternatives and any source-defined demand band | Compute a selected path from explicit data. AHR basic requirements and advanced additions have distinct applicability. |
| Authored competency | Standard, dimension, exact source leaf, definition prefix, disposition, authored permutation IDs and normalized label keys where present | Explain why a leaf has evidence even when its physical sample belongs to another definition. |
| Source provenance | Publisher, source file, immutable revision, byte digest, license, reference URL and reviewed editorial changes | Rebuild and explain a change without network access in normal runs. |

Keep the existing CCSS converter, tree and IDs readable through a CCSS adapter. Project the grade, domain group, domain, cluster, standard and substandard structure into ordered nodes. Preserve existing search and detail behavior where CCSS presents a parent with nested children. Only the scored terminal entries contribute to the coverage denominator. Give KMK its own stage and strand navigation. A national milestone does not define an annual teaching sequence.

Use the complete IQB URI as external identity. The local key for primary 1.1.2 is `KMK.P22.i1.b2r`, corresponding to [the IQB concept](https://w3id.org/iqb/v10/i1/b2r). Use stable, distinct local keys across dimensions within a module. The local leaf ID can precede a competency slug and the existing label-set hash. Preserve CCSS prefixes, suffixes, seeds and filenames. Check duplicate and unresolvable keys before publishing coverage. A display title or local suffix alone cannot identify the source.

### 1C. Import KMK Content

1. Pin the [four Content schemes and their licenses](research.md#source-material). Primary, Sek I and AHR live in different repositories. Record all three immutable revisions in a source manifest. Use separate files for ESA and MSA. Retain the current CCSS update invocation unchanged.
2. Follow the [source updater](../../../src/scripts/update-standards-source.ts) pattern. Allow offline input. Parse pinned SKOS with an RDF reader, or verify a matching IQB CSV export against the same hierarchy. Review dependency and command changes before adopting them. Keep conversion out of the browser and the generation pipeline.
3. Validate parent and child links, root reachability, cycle freedom, stable identity, order, duplicated suffixes and applicability. Reconcile the [documented corrections](research.md#source-checks-for-the-importer), the missing Sek I notation 1.16, primary cross-links and the AHR alternatives. Keep original identifiers when fixing editorial wording. Separate English display summaries from the source text.
4. Produce a dry-run report of added, removed, moved and changed entries, including changes in rights, level and alternatives. Flag affected existing targets and unresolved references. Apply accepted changes atomically to the tracked canonical source and its provenance. A failed conversion leaves the last accepted snapshot intact.
5. Keep original synthetic tasks and independently written summaries under the [rights approach](research.md#rights-and-attribution). Credit IQB, retain CCSS and Achieve the Core notices and link the official documents. Keep exam tasks, illustrations and separately published solutions outside the importer.

**Verification.** Repeated conversion of identical inputs produces identical bytes. Check the pinned 46 primary, 52 ESA, 60 MSA and 47 AHR leaves. Confirm 24 pairs of equal ESA/MSA wordings retain distinct URIs. Verify 35 AHR entries for both levels and 12 advanced additions before filtering alternatives. Compare the selected source set with the pinned inventory. Report upstream revisions explicitly instead of assuming those counts hold forever. Test malformed data, duplicate IDs, deleted or reparented leaves, changes to one file and a no-change run. Repeat the CCSS baseline comparison.

## 2. Coverage and explorer

**Implemented from `e2a7933b`.** See the [catalog and recovery guide](../../harness/standards-explorer.md#coverage-catalog)
and [verification results](#phase-2-results). Preview offers CCSS and KMK Content. The
isolated KMK module contains only metadata. Target authoring starts in Phase 3.

**Deliverable.** Browse independent Content hierarchies in the existing responsive explorer and validate a complete multi-standard snapshot. During this phase, use fixtures or an isolated module containing only metadata for KMK. Unauthored entries appear as needing analysis. Keep the public release on the existing CCSS path until Phase 4.

### 2A. Resolve competencies and evidence

- In [standards-coverage.ts](../../../src/lib/standards-coverage.ts), replace the fixed CCSS input selection and grade inference with the selected source adapter. Keep the shared prefix index for existing targets. Resolve active targets and implementation TODOs against the exact leaf, and check explicit IDs on ontology TODOs and exclusions. Surface orphaned or ambiguous definitions in the validation report. Document any proposed change to acceptance checks for review.
- Preserve all authored associations before [spec validation](../../../src/lib/spec-validator.ts) selects a representative for overlapping permutations. Keep the normal five exports. Group by source leaf and competency before aggregating. A duplicate permutation may share a production draw while two source records remain separately visible.
- Keep existing distinctions among source analysis, ontology gaps, implementation gaps, exclusions, matches and published evidence. A leaf may contain several dispositions. Preserve the current CCSS counting semantics, including mixed scope, and explain them in the overview. Distinguish source entries with any work from fully covered in-scope competencies. Keep TODOs grouped by authored package IDs in each selected hierarchy.
- Use [the existing index builder](../../../src/lib/asset-index-builder.ts) for associations and [the producer](../../../src/lib/asset-index.ts) for evidence checks. The browser may show an exact label-set match only after a target has been authored and matched. An available index needs evidence for every implemented permutation to indicate Released. An isolated KMK preview can show existing matching exercises without claiming that a KMK release has shipped.

### 2B. Publish self-consistent snapshots

The proposed design publishes a small catalog per channel listing the available standard and dimension pairs and their versioned tree, coverage and manifest paths. Keep one coverage bundle per pair and the shared asset index. Keep the old CCSS paths working. Resolve only the selected bundle in the browser.

| Work area | Planned change and regression check |
|---|---|
| [Mapping](../../../src/scripts/map-standards.ts) and [validation](../../../src/scripts/validate-coverage.ts) | Iterate selected bundles while reusing the catalog and compatible-pair index. Resolve each standard’s ontology usage explicitly. Scope the CCSS K–8 count diagnostic to CCSS. Compare actual leaf sets with the selected source and applicability, including equal-sized sets with swapped IDs. |
| [Identity](../../../src/lib/coverage-identity.ts), [observations](../../../src/lib/coverage-observation.ts) and [core store](../../../src/lib/coverage-core.ts) | Include the standard, dimension, source digest, applicability selection, relevant target closure and used ontology semantics. Account for shared imports. Version changed formats and producer behavior. Keep channel and publication time out of the semantic core. A KMK-only source change should reuse an unaffected CCSS core when its other inputs are unchanged. |
| [Local refresh](../../../src/scripts/refresh-local-explorer.ts), [snapshot storage](../../../src/lib/local-explorer-snapshot.ts) and [Vite](../../../vite.config.js) | Prepare all selected bundles, one local index and pooled images in a single staged snapshot. Publish the completion marker last. Keep progress events and the prior snapshot on failure. Serve only completed snapshots. Continue excluding only the index publication timestamp from the local asset digest. |
| Compatibility | Keep the current schema 4 reader and schema 2 support for legacy `latest` only. If the catalog is absent on a known legacy release, use its CCSS triple. Distinguish that case from a corrupt catalog, unknown schema, missing advertised bundle or mismatched channel. Avoid mixing data from successive refreshes. |

Use the [harness change table](../../harness/harness-changes.md) to classify cache and graph effects. In particular, changing coverage identity can trigger the pipeline machinery guard. Verify clean reuse after a graph rebuild and check for unintended image churn. Check that the normal offline path never downloads standards.

### 2C. Extend the current explorer

The [December update](../../history/017-standards-explorer.md) separated the interface, sample reader and publication checks. Keep those boundaries.

1. **Selection and loading.** Extend [store.ts](../../../src/standards-explorer/store.ts) and [Header.tsx](../../../src/standards-explorer/Header.tsx) with a standard selector independent of Release/Preview and Released/Local. Reserve a dimension selection and hide it for a single dimension. Proposed deep links use `?standard=kmk` and later `&dimension=processes`. Preserve existing `view` and `assets` parameters. Omitted standard selects CCSS. If a pair is absent in Release but available in Preview, explain availability and offer a deliberate switch.
2. **Navigation and results.** Update [Navigation](../../../src/standards-explorer/Navigation.tsx), [Results](../../../src/standards-explorer/Results.tsx) and [model.ts](../../../src/standards-explorer/model.ts) to use node kinds, paths and source IDs. Replace the universal Kindergarten default, ID-derived grade labels and literal standard-level search assumption. Support source notations, local identifiers and English wording. Clear incompatible detail, filter and search state when the hierarchy changes.
3. **Counts and details.** Use the same applicability selection for [Overview](../../../src/standards-explorer/Overview.tsx), [Tasks](../../../src/standards-explorer/Tasks.tsx), result badges and [Details](../../../src/standards-explorer/Details.tsx). Show the stage, full path, source and exclusions. Keep narrow-screen Back behavior, focus return, keyboard operation and selected-row rendering. Test long labels and no results.
4. **Responsiveness.** Retain [asset-index-reader.ts](../../../src/lib/asset-index-reader.ts) as the browser boundary. Keep one lookup per immutable index object and one shared pending request per input. Start coverage independently of sample loads. Discard superseded successes and failures when selection, channel or snapshot changes. A sample outage leaves the hierarchy browsable with Retry samples. Pending or unavailable evidence must stay distinguishable from Ready.

### Phase 2 verification

- Extend coverage, observation, snapshot, model and store tests. Exercise rapid switches, late failures, a missing index and successful retry, same-revision local refresh and replacement of a cached index object. Verify the browser import graph stays free of producer and ontology-validation code.
- Run the [coverage build and validation](../../harness/standards-explorer.md) both warm and with `--rebuild-graph`. Inspect the work counters for avoidable catalog reads and repeated index construction. A timestamp-only refresh should reuse the core. Changing a sample reference or requested labels should invalidate the affected local snapshot.
- Compare cold startup, broad search, row updates and mobile focus with Phase 1. The recorded 64 ms local broad-search median and 100 ms goal are comparison points under comparable conditions. Report the browser, data volume, runs and outliers. Check the legacy CCSS view and new KMK view separately.
- Document the chosen schema, routes, update and recovery procedures in the [explorer guide](../../harness/standards-explorer.md). Include new commands in the [command reference](../../commands.md) if introduced. Keep the current release readable throughout the migration.

### Phase 2 results

Both Preview and the CCSS-only release projection reproduced the original tree, coverage
fields and task list of `v0.40.0-01` after removing the timestamp and new provenance fields.
All 2,652 authored CCSS permutations retained a match, including those sharing a production
draw. Of 467 CCSS entries, 466 have authored work, 465 have all in-scope work covered and
461 count as fully covered. KMK has 205 entries awaiting analysis in 28 groups and no
targets. Replacing a KMK leaf with a different ID at constant count failed validation.
The existing CCSS Modeling parent warning remains.

The cold build scanned shared capabilities once and built one compatible-pair index.
The warm build hit both observations and cores without loading model catalogs or matching
targets. Release reused the CCSS core. Offline coverage needs only the tracked sources
and installed dependencies. The input and producer versions advanced to 6, the core and
observation formats to 3, and the local snapshot marker to 3. Dataset identity stayed
unchanged.

The first graph reconstruction used the [Phase 1 generation](ccss-baseline.md) in this
worktree. Seven view and checklist inputs predated the checkout, so four pairs rendered
30 images. All 1,100 shard references and all dataset entries were identical before and
after. The next reconstruction reused 38,996 graph nodes and rendered nothing. The
development observation was unavailable in this worktree, so both affected runs used
Docker to confirm reuse of 3,033 matches and zero changed pairs. The strict offline
audit found passing records for all 7,364 samples. The churn
report found no changed images or identities. Train and validation remained disjoint.
One cold local refresh took 76.40 s. Three warm refreshes took 11.46, 12.02 and 11.55 s.
Each linked 7,364 samples and wrote zero image bytes.

These are medians in milliseconds over three fresh headless Chromium 148.0.7778.96
pages per selection. The production build, viewport (1440 × 900), disk-backed routes,
released index (2,547 label groups) and interaction timings follow the
[Phase 1 measurements](ccss-baseline.md). The catalog adds a request before the selected
bundle loads. The CCSS Preview triple totalled 3.12 MB and KMK 0.30 MB. No page
requested the other standard's bundle.

| Action | Phase 1 CCSS | Legacy CCSS Release | CCSS Preview | KMK Preview |
|---|---:|---:|---:|---:|
| First list | 102.8 | 149.6 | 154.3 | 135.1 |
| List and released revision | 120.9 | 149.7 | 154.3 | 135.1 |
| Open High School or AHR | 34.4 | 35.9 | 36.6 | 30.5 |
| Select `A-SSE.A.1` or first AHR row | 30.0 | 30.0 | 30.3 | 30.8 |
| Enter `a` | 57.6 | 64.5 | 61.3 | 35.0 |

First-list times ranged from 148.3–158.8 ms on Release, 152.8–162.2 ms on CCSS Preview
and 133.7–138.9 ms on KMK. Startup was slower than Phase 1. Broad search stayed under
100 ms in all nine runs. The slowest search was 65.1 ms. CCSS produced 384 results,
KMK 249 including searchable groups. Long tasks measured 51–56 ms for CCSS and none for
KMK. High School has 193 visible Preview rows including Modeling, compared with 192
in the legacy view. AHR has 47 unfiltered rows. At narrow widths down to 320 px,
Back restored row focus. Browser checks also covered the explicit Release-to-Preview
switch, switching standards, alternatives, backlog and missing dimensions.
