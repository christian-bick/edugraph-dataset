# EduGraph Dataset

**EduGraph Dataset** is a synthetic ML dataset generator designed to produce highly controlled, precisely labeled training data for AI models in the education sector. 

By leveraging the [EduGraph Ontology](https://github.com/christian-bick/edugraph-ontology), this project programmatically generates math-related visual datasets—ranging from basic counting exercises to complex arithmetic procedures—where every generated image is mathematically bound to its educational labels.

## Dataset

The latest generated and released version of the dataset is available on Hugging Face:
👉 **[christian-bick/edugraph-exercises](https://huggingface.co/datasets/christian-bick/edugraph-exercises)**

Explore its standards coverage and generated tasks:
👉 **[EduGraph Coverage Explorer](https://coverage.edugraph.io)**

> **Version Alignment:** The dataset version is strictly tied to the version of the [EduGraph Ontology](https://github.com/christian-bick/edugraph-ontology) it was generated with. This ensures that the semantic labels stay consistent with the training data. For example v0.6.0-02 refers to the second dataset revision for ontology version 0.6.0. 

Dataset release `v0.40.0-01` completes in-scope CCSS mathematics coverage from kindergarten
through high school using ontology v0.40.0. [CCSS completion history](docs/history/016-completing-ccss-mathematics.md) ·
[Dataset release](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-01)

[Dataset release `v0.40.0-02`](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-02)
adds [KMK mathematics Content](https://coverage.edugraph.io/?standard=kmk) in English.
It preserves all 7,364 CCSS images. KMK reuses 1,592 of them and adds 32 new images.
Of the 205 KMK requirements, the released exercises cover 14 fully and 127 in part.
The other 64 have no active exercises yet.

The [0.37.0 adoption history](docs/history/011-arithmetic-and-formal-boundaries.md) explains the restored arithmetic structure,
retained expression/writing placements and formal-companion activation.
Published dataset versions remain independently versioned.

## General Concepts

The pipeline is built on a **Label-Driven Generation** paradigm. Instead of generating a math problem and attempting to label it, the system receives a set of constraints (e.g., "Must include zero", "Uses addition") and generates training artifacts that satisfy those labels and expose the visual or necessary textual clues a classifier needs to defend them.

The relationship between target claims, dimension-neutral label declarations, generator/view
capabilities, canonical payloads, and rendered tasks is defined in
[Label Architecture](docs/label-architecture.md).
Distinct mathematical payload families, such as written expression structure and evaluated
calculations or collection totals and enumerations, can share rendering helpers while retaining
separate typed capability contracts.
The [generator reference](docs/spec-generator.md#spec-g2--the-schema-maps-to-abstract-mathematical-configuration-only)
defines numeric-range quantities for numeral and place-value representations.

The architecture is split into three main parts:
*   **The Brain (Generators):** Abstract mathematical constraint satisfiers.
*   **The Body (Views):** HTML/CSS renderers that turn abstract math into visual DOM elements.
*   **The Heart (Orchestrator):** A Playwright-powered Node.js pipeline that generates permutations, injects them into views, captures screenshots, and compiles the dataset metadata.

Mathematical capabilities are declared before generation. Source readiness and generated-dataset
acceptance are validated separately. The [remaining-work index](docs/plan/README.md) tracks
deferred work and the classifier handoff; [history](docs/history/README.md) tells the story of the major changes.
The [label-policy reference](docs/label-policy.html)
visualizes the current ontology-entity dependencies and their separate activation policy from
the authored declarations. The [numeric annotation history](docs/history/012-numeric-annotation-consolidation.md)
explains the shared lens policy, quantity contracts and generation-order decisions behind it.

The [contributor guide](docs/README.md) maps the generation pipeline and points to the documentation for each task.

## Curriculum mappings

Use [the standards graph](docs/harness/release.md#srcscriptsgenerate-standards-graphts) to browse
CCSS and KMK independently of image availability. Select a framework and edition from
`standards-graph.json`, then follow its ordered roots and children. The matching
`release-manifest.json` lists checksums and counts. Use the separate asset index for images.

## Label lenses for classifiers

Dataset releases include `label-lenses.json` at the Hugging Face repository root and as a
GitHub Release asset. Load it from the **same immutable dataset revision** as the images and
metadata. It resolves the twelve reviewed lens families to their exact members and records the
policy hash, ontology package provenance, source commit and dataset revision. Older releases
without this file do not implicitly acquire the new supervision policy.

For each gold annotation, a nonempty intersection with a lens's members activates that lens.
Training and evaluation then assess its complete exact label set; an absent optional lens
contributes neither positive nor negative feedback. Operand-width roles are separate lenses,
so a largest-operand label does not activate smallest, dividend or divisor widths. Labels outside
the catalog keep their ordinary treatment. The file uses full ontology IRIs; normalize the public
metadata's short names to the same identifiers before comparing them. Public rows remain
`file_name`, `labels`, and `solution`, with no additional per-row lens field.

The dataset authoring guarantee is [SPEC-13](docs/spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
The [classifier handoff](docs/plan/classifier-lenses.md) describes the
remaining training work; the [export commands](docs/harness/release.md#srcscriptsgenerate-label-lensests)
produce and validate the release file from a clean checkout. The
[consolidation history](docs/history/012-numeric-annotation-consolidation.md#important-decisions)
explains the quantity repairs and release-portability decisions.

## First Steps

### Prerequisites

*   [Node.js](https://nodejs.org/) 24 LTS (the supported major is recorded in `.nvmrc`)
*   Docker Desktop or another compatible Docker runtime for canonical generation

### Installation

```bash
npm install
# Install Playwright dependencies for headless image generation
npx playwright install --with-deps chromium
```

### Usage

**1. Generate the Dataset**
Use `--spec` to select the curriculum. In a clean checkout, start [shared generation](docs/harness/generation.md#shared-evidence) explicitly with `--from-lock`. The pinned Docker renderer rebuilds the pool from the versioned draw lock. An optional image cache saves rendering time. Subsequent runs reuse compatible images and reviews across curricula.
```bash
# Check both standards, including isolated development modules
npm run check

# Reproduce the pinned pool once in a clean checkout
npm run generate:dataset -- --spec=ccss --from-lock

# For subsequent updates, use the existing pool
npm run generate:dataset -- --spec=ccss --affected

# Verify current references and physical reviews offline before merging
npm run audit:dataset -- --spec=ccss
```

The same `--generator`, `--view`, `--training-only`, and `--concurrency` filters apply to
full and scoped generation. Container dependencies are isolated from host `node_modules`
and reused while the lockfile and canonical renderer image remain unchanged, keeping
targeted canonical iteration warm and repeatable.

When upgrading an existing dataset to manifest schema 10, run the unfiltered generation command
above to establish the baseline for both splits before using `--affected` or scoped generation.
See the [canonical rollout checklist](docs/plan/half-time-review/README.md#rollout-and-remaining-work).

**1b. Merge the Union Dataset**
The released dataset at `out/dataset/` is the **union** of eligible standards. Isolated previews stay outside the release. Its public `metadata.jsonl` contains only the image path, ontology labels and a `solution` flag. Keep the operational snapshot and matching review caches for replay and recovery.
Physical samples are deduplicated without losing competency provenance: one retained image can
provide released evidence for multiple exact target permutations in the asset index, while the
PNG and public metadata row remain singular.
```bash
npm run merge:dataset
```
*(Tip: You can filter the generation using optional parameters:
*   `--generator=X`: Limit generation to a specific generator module.
*   `--view=Y`: Limit generation to a specific visual view rendering.
*   `--training-only`: Skip validation set generation to speed up the process.
*   `--affected`: Resolve and render only exact pairs reached from the persisted dependency delta.
*   `--rebuild-graph`: Reconstruct the complete graph authoritatively, compare it with the previous graph, and execute only the changed closure; cannot be combined with a scoped generation flag.
*   `--from-lock` explicitly reconstructs a complete shared pool when no snapshot is active. It requires the committed lock and pin. For an existing snapshot, use [recovery or rollback](docs/harness/generation.md#existing-workspaces-and-migration).
*   `--reset-graph` applies only to independent datasets and regenerates every pair.
*   `--concurrency=N`: Set the bounded Playwright worker count (default: 8).)*

Repository scripts reject unknown flags, positional arguments, missing values and duplicate
single-value options, with a usage message. Pass options after npm's `--` separator; a typo
such as `--affectd` stops before Docker starts. Without the separator npm turns options into
configuration, which the scripts do not check, and `--affected` is then lost.

Scoped generation is transactional and dependency-checked. A scope that would leave stale
sibling pairs stops with a causal-path diagnostic, and a failed run discards its staged output
and leaves the previous dataset intact.

After the first full shard baseline, let the dependency graph select exact changed pairs:
```bash
npm run generate:dataset -- --spec=ccss --affected
```
An unscoped `--affected` run with nothing to do normally exits before Docker starts. Authored inputs change artifact identities
automatically: targets, generator and view specs, module code and its imports, checklists, the
VQA system prompt and the pinned ontology. Shared pipeline machinery does not. A guard stops the
next run after most such changes and names the changed files, but it cannot see every change
(render configuration such as `vite.config.js`, for one). Consult
[After changing the harness](docs/harness/harness-changes.md) before the next run either way; it
says whether the change needs `--rebuild-graph`, an identity bump or `--reset-graph`. The
[generation guide](docs/harness/generation.md) and the
[dataset and identity guide](docs/harness/dataset-identity.md) describe the mechanism,
including the `out/dataset-<spec>/current.json` pointer to immutable shards under
`out/.dataset-store/`.

**2. Generate Coverage Report**
Analyze the generated dataset to ensure proper pedagogical label coverage and distribution.
```bash
# Generate report for curriculum standards
npm run report:coverage -- --spec=ccss
```
The `--spec` parameter is required. Pass `--spec=union` to analyze the merged release dataset in `out/dataset/`.

**2b. Audit the Train/Validation Split**
Check that validation content is disjoint from train, free of duplicates, and covers the views and labels that training does.
```bash
npm run report:splits -- --spec=ccss
```

Check the actual PNG bytes for duplicates, including identical images with conflicting
labels or question/solution flags and images shared across train and validation:
```bash
npm run audit:images -- --spec=ccss
npm run audit:images -- --spec=union
```
This offline audit reports every byte-identical group. Conflicting annotations and
cross-split duplicates fail; same-split copies with identical annotations produce warnings.
The strict dataset audit and union merge enforce these checks automatically before release.

**2c. Audit the Committed VQA Cache**
Release validation is a strict offline, read-only check. It never calls Gemini or changes
the cache, and it requires exact passing coverage for canonical images:
```bash
npm run audit:dataset -- --spec=ccss
```
Live Gemini validation is deliberately separate: generate canonically, then run
`npm run validate:dataset -- --spec=ccss` on a development machine with
`GEMINI_API_KEY` configured. Checklist, ontology-context, and dedicated VQA system-prompt edits
invalidate affected records automatically. Response-schema, pass/fail implementation, evaluator
model, and validation-pipeline changes are machinery: rebuild the graph when their behavior changed,
and add `--force` when unchanged images must actually be re-evaluated by Gemini.
Ontology context includes the library's involvement statements with their supporting comments.
Fresh evaluations use Gemini Flash 3.8 with LOW thinking. A failed evaluation receives
one independent HIGH review using the same input; both judgments are kept in the cache.
HIGH is the maximum supported thinking level. Uncertain labels retain their existing
passing policy and appear in the report. Live validation defaults to three concurrent
samples. Use `--retry-failed` to re-evaluate failed records while retaining passing
coverage, or `--force` for a complete rerun of the selected scope. An interrupted HIGH
review resumes automatically when validation is run again without `--force`.

**2d. Audit Label Architecture**
Inspect label-dimension cardinality, exact generator/view capability provenance, schema ownership,
source-code warning signals, and the production tuples affected by every finding:
```bash
npm run audit:label-architecture -- --spec=ccss
```
The command writes deterministic Markdown and JSON under
`temp/label-architecture/<spec>/`. Its default output is a review report; add `--strict` to make
classified architecture violations fail the command. When the generated dataset's
dependency graph exactly matches current capabilities, the audit reuses its successful tuples
instead of repeating target matching.

**2e. Audit Label Dependencies**
Check annotation dependencies and conflicts across admitted generator/view selections and
every stored sample within the agreed Arithmetic, Intuitive Mathematics, and Formal Mathematics
Area allowlist:
```bash
npm run audit:label-dependencies -- --spec=ccss
npm run audit:label-dependencies -- --spec=ccss --strict
```
The audit writes deterministic Markdown and JSON under `temp/label-dependencies/ccss/`.
The default command reports findings without failing for them. `--strict` rejects missing
non-range dependencies and declared annotation conflicts for every eligible finalized sample,
independently of generator, view, or payload. Runtime generation, dataset
validation, repository checks, and union-source validation use the same gate. Pre-draw
selection omissions and range-presence findings stay report-only. The audit reads annotations
and ontology membership without running generators or changing labels. See the
[completed implementation record](docs/history/008-label-dependencies.md#after).

Configuration-based `inferredLabels` is an annotation fallback with no matching capability.
Prefer invariant and schema declarations when labels must be requestable; see the alternatives
and preservation requirements in [SPEC-12](docs/spec-general.md#spec-12--inferred-annotations-are-a-fallback-without-matching-capabilities).

**3. Run Repository Checks**
Run TypeScript type checks, generator/view spec audits, label usage checks, and target standard spec validations.
```bash
# Run all repository checks across all specs
npm run check

# Run checks targeting a specific spec
npm run check -- --spec=ccss
```

All standards-check entry points enforce label eligibility, Area/Ability cardinality, and active
target matching through one shared validator. Ontology eligibility and traversal use the pinned
`edugraph-ts` library; dataset cardinality and matching policy remain here.
`npm run check:affected` reuses the existing dataset
graph for delta matching when its pinned ontology provenance is current; `--rebuild-graph` requests
fresh matching. Declaration checks still scan the selected catalogs/specs completely.

**4. Run Tests**
Validate the mathematical logic, constraints, and edge cases of the generators and library modules.
```bash
# Fast unit-test loop
npm run test

# Catalog and end-to-end integration tests
npm run test:integration

# Exhaustive generator-domain and catalog proofs
npm run test:proof

# Complete test gate
npm run test:all
```

The fast loop shares modules between test files, with module-mocking tests kept isolated.
The complete gate keeps every test file isolated.

**5. Development / Debugging**
Start the local Vite server to interactively preview the HTML/CSS rendering of the views.
```bash
npm run dev
```

The same server exposes the CCSS and KMK coverage and task explorer at
[`/`](http://localhost:5173/). The explorer
shows a local snapshot of the current working-tree specs during development. Use
**Refresh local data** after generation, spec, view, generator, or ontology changes. The
refresh builds a complete versioned snapshot under `temp/standards-explorer-preview/`;
normal browsing reads only that snapshot and never holds handles in the transactional
`out/` directories.

The details sidebar also shows every released question and solution image for each
implemented label combination. Those independent samples are indexed from the merged
union dataset and loaded directly from the tag-pinned Hugging Face release. A local refresh
builds the equivalent index and copies its selected images into the immutable development
snapshot; no union-merge command is needed.

Coverage generation reads the canonical CCSS tree at `public/coverage/ccss-tree.json` and
the [KMK mathematics inventory](data/standards/kmk.json) offline. Every coverage manifest
records the selected standard and dimension, exact source digest, used ontology semantics and
repository-content identity used to build it.
Standards-source conversion is an explicit, dry-run-first operation:
```bash
# Convert a candidate immutable CCSS revision into the tracked tree; add --apply to accept it.
npm run update:standards-source -- --revision=<40-character-commit>
```
The standards updater fetches only the explicitly named revision, reports the ID-level delta, and
replaces the tracked canonical tree only with `--apply`. It does not alter dataset generation:
authored targets under `src/spec/` are the sole standards-side dataset input. Updating the exact
`edugraph-ts` package and lock changes ontology provenance, which authoritatively reconstructs the
complete graph. Entity, definition, `partOf`, and `specializes` relation records are then compared with the prior
graph, so only targets, pairs, or VQA records reached from changed used semantics become stale.
Unrelated ontology changes do not churn images or validation results; unversioned mutations are not
development inputs and are eliminated by the exact locked install used for canonical work.
The timestamp-free coverage computation is stored immutably under its complete input key. Local
runs reuse that core and generate channel-specific metadata as a cheap projection when the effective
coverage inputs are identical. CI, release, and deployment reconstruct a job-local core
authoritatively; they do not share coverage caches between workflows.
Local development keeps an untracked observation under `temp/coverage-core/.observations/` so
Git candidate paths and per-file semantic records can prove an unchanged core key before loading
model catalogs. Use `--rebuild-graph` after relevant coverage machinery changes; CI, release, and
deployment perform that authoritative reconstruction automatically.

Select **KMK** in Preview or open [KMK locally](http://localhost:5173/?standard=kmk).
Browse 205 Content requirements across Primary, ESA, MSA and AHR. Search by notation,
identifier or English summary. An AHR course and its alternatives narrow the results,
totals and backlog together. The stages describe educational milestones in Germany.

| Milestone | Mathematics Content | Requirements |
|---|---|---:|
| [Primary](src/spec/kmk/primary.ts) | End of grade 4 | 46 |
| [ESA](src/spec/kmk/secondary-esa.ts) | First school-leaving qualification, end of grade 9 | 52 |
| [MSA](src/spec/kmk/secondary-msa.ts) | Intermediate school-leaving qualification, end of grade 10 | 60 |
| [AHR](src/spec/kmk/upper-secondary.ts) | General higher education entrance qualification (Abitur) | 47 |

Each competency has an active target, a pending implementation or ontology task, or a
documented exclusion. Only active targets contribute exercises. One image can support
several standards. A release verifies every active target against its exact requested
labels in the merged index. Full Content coverage also requires resolving all in-scope
tasks. Processes and the CCSS Standards for Mathematical Practice are separate future work.
See the [explorer guide](docs/harness/standards-explorer.md) and
[release procedure](docs/harness/release.md#rehearse-a-release).

On `localhost` or `127.0.0.1`, a **Released / Local** switch controls only the sample
images. Released uses the immutable published asset index; Local uses PNGs served from
the latest explicit development snapshot and can be opened at
[`/?assets=local`](http://localhost:5173/?assets=local).
The renderer module directory at [`/modules.html`](http://localhost:5173/modules.html)
links to this mode as well. Coverage and navigation state
do not change when the image source changes. Deployed explorers always use release-pinned
images and do not render the image-source switch. Instead, production exposes a
**Release / Preview** coverage switch: Release loads the coverage snapshot published with
the latest dataset release, while Preview loads the exact deployed `main` snapshot. The
`generate:asset-index` and
`validate:asset-index` commands remain release/CI operations.

A dataset-covered leaf is labeled **Released** only when the selected asset index has an
exact requested-label-set match for every implemented permutation. Otherwise it is
labeled **Ready** with the same green theme and an hourglass icon. Released mode therefore
shows publication status, while Local mode previews whether the current snapshot has enough
evidence to become the next release. Release validation enforces the same invariant and
blocks publication if any production permutation lacks exact asset evidence.

### Coverage Explorer Deployment

The production explorer defaults to **Release**, combining the latest GitHub Release's
coverage catalog and asset index. Each versioned bundle records its standard and source commit.
Older releases retain their CCSS-only layout. Firebase serves the JSON and the images come
from the same Hugging Face revision.
Its **Preview** mode combines the coverage snapshot regenerated from the exact validated
`main` commit with that released asset index, showing which current competencies already
have published evidence and which remain Ready for the next release. Preview can be linked
directly with `/?view=preview`. Every
successful push validation on `main` calls the reusable deployment workflow, while a
successful tagged dataset release publishes its immutable coverage snapshot after the
Hugging Face upload and dispatches the same workflow to promote its assets. The files are
served from the `edugraph-coverage` Firebase Hosting site, so the browser has no
cross-origin GitHub dependency. Google authentication uses
Workload Identity Federation from the trusted `main` workflow context and requires no
long-lived Firebase service-account secret. Firebase serves the explorer's built
`index.html` directly at the hosted root; the deployment can also be started manually
with `workflow_dispatch`.
The same deployment downloads the latest release's `asset-index.json` to
`/dataset/asset-index.json`. The index contains references only; the PNG files remain
published exclusively in the Hugging Face dataset. Mutable coverage JSON and the released
asset index use revalidation caching so a new deployment cannot remain hidden behind a
previous release's browser or CDN cache entry.

## Contributing

To add a competency target, generator or view, follow the [content-authoring workflow](docs/content-authoring.md). Look up individual npm scripts in the [command reference](docs/commands.md).

## License & Attributions

EduGraph’s original software is licensed under the [Apache License, Version 2.0](./LICENSE). Third-party standards text, data, and fonts are subject to the terms listed below.

### Third-Party Data Attributions

* **Common Core State Standards**: The educational standards mappings are aligned with the Common Core State Standards.
  * *Common Core State Standards © Copyright 2010. National Governors Association Center for Best Practices and Council of Chief State School Officers. All rights reserved.*
* **Achieve the Core Dataset**: Standards metadata is structured using dataset entries compiled from the [achieve-the-core](https://huggingface.co/datasets/allenai/achieve-the-core) database by the Allen Institute for AI, which is licensed under the Open Data Commons Attribution License ([ODC-By 1.0](https://opendatacommons.org/licenses/by/)).
* **Bildungsstandards der KMK** use identifiers and hierarchy data from the [IQB mathematics vocabularies](https://iqb-vocabs.github.io/vokabulare/bildungsstandards.html) published by the Institut zur Qualitätsentwicklung im Bildungswesen under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). EduGraph supplies the English summaries. The [source inventory](docs/plan/iqb/research.md#source-material) links the official KMK documents and distinguishes their terms from those of the vocabularies.
* **Fonts**: Inter and Roboto Mono are self-hosted through Fontsource packages and licensed under the SIL Open Font License 1.1.
