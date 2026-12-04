# EduGraph Content: Technical Documentation

This document describes the shared architecture, pipeline orchestration, and development workflows of the EduGraph Content ML Dataset Generator. Content-specific contracts and implementation details belong with their modules; authoring rules belong in the reference library. Every coding agent reads this document before a task, so it stays short: the mechanism behind a command belongs in a harness guide.

> **Authoring rules live in [`docs/`](docs/README.md)** — the reference library covering generator/view specifications and implementations, the visual checklist contract for views, and competency target specs. This document covers architecture, core concepts, the command table and workflows, and links into that library rather than restating it.

> **Mechanisms live in [`docs/harness/`](docs/README.md#harness-guides)** — guides to generation, validation, matching, the checks, the explorer and releases. Load one when a task touches its area; the [routing table](docs/README.md#which-files-to-load) says which.

## 1. Architecture Overview

### Label-Driven Generation
The core philosophy of this system is **Label-Driven Generation**. Configured pedagogical labels derived from the EduGraph ontology constrain the mathematical properties and cognitive task represented by each artifact. The system receives these constraints and produces a task whose mathematics satisfies them and whose visible or necessary textual clues make them reasonably defendable to a classifier.

### The Three Pillars
The architecture is divided into three distinct layers:
1.  **The Brain (`src/generators/`)**: Instantiates canonical mathematical problems from resolved typed configuration. It has no knowledge of how a problem is visualized or what learner action a view will request.
2.  **The Body (`src/visuals/`)**: HTML/CSS/TS renderers that run in the browser. It is organized into `views/` (individual exercise layouts), `components/` (shared UI elements), and `helpers/` (shared layout/math algorithms).
3.  **The Heart (`src/scripts/`)**: Node.js scripts orchestrating Playwright (headless browser). These scripts unite the Brain and the Body, generating problems, injecting them into the renderers, taking screenshots, and compiling the metadata.

## 2. Core Concepts & Types

This section names the concepts that every task touches. The mechanisms behind them are in the
harness guides under `docs/harness/`. Load the guide for the area you change; the
[routing table](docs/README.md#which-files-to-load) says which.

- **Problems and payloads.** A generator returns a `ProblemStub` (`{ data }`). Orchestration
  turns it into an `AbstractProblem` (`{ type, data, labels }`) and passes a `RenderPayload` to
  `window.renderView(payload)` in the browser. `ViewTypeMap` in `src/types/problems.ts` maps each
  view ID to the payload types it accepts, so the compiler checks that a generator and a view fit
  together. [Details](docs/harness/concepts.md#renderpayload--viewtypemap)
- **Ownership.** Generators own the canonical mathematical payload and its invariants. Views own
  the presentation and the learner action. Matching resolves a target against a compatible
  generator/view pair from the capabilities in their `spec.ts` files and never inspects payloads.
  Orchestration resolves an artifact's ontology labels; `generator.ts` never authors them.
  [docs/label-architecture.md](docs/label-architecture.md) holds the conceptual model, and
  [the concepts guide](docs/harness/concepts.md#capability-ownership-and-task-projection) the
  operational notes.
- **Spec modules and datasets.** `src/spec/<module>/` holds the competency targets of one
  education standard. Each standard generates into `out/dataset-<module>/`, with its VQA cache
  in `cache/vqa-validation/dataset-<module>/`. The union `out/dataset/` is the released artifact,
  built by `npm run merge:dataset`. It is a build output and never a source of truth.
  [Details](docs/harness/dataset-identity.md#specs-and-the-union-dataset)
- **Dependency graph.** The `manifest.json` of each standard records a dependency graph from
  targets, capabilities and source files down to images, VQA records and coverage records.
  `--affected` generation and live validation use it to execute only what a change reaches.
  Pipeline machinery, the runtime import closure of the generation and validation scripts, is
  outside that graph. After such a change a guard stops the next run and asks for a full
  `--rebuild-graph`. The rebuild re-executes only nodes whose identity changed, so a change that
  alters rows or pixels of unchanged pairs also needs an identity bump. The guard does not watch
  render configuration such as `vite.config.js`, or machinery files that are themselves graph
  inputs. [After changing the harness](docs/harness/harness-changes.md)
- **Sample identity.** A sample is identified by
  `(target.id, generatorId, viewId, split, mode, instanceIdx)`, written as a sample key. Seeds
  (per recorded retry attempt), filenames and validation-split membership are pure functions of
  that identity (`src/lib/generation.ts`). A code change therefore invalidates only the samples whose identity
  inputs it touches, and every sample can be replayed alone.
  [Details](docs/harness/dataset-identity.md#sample-identity--determinism)
- **Visual QA.** `validate:dataset` has Gemini judge the question image and the solution image
  independently, each against the central view checklist and the view's own `checklist.md`.
  The dependency graph decides which cached judgments are still valid.
  [Details](docs/harness/validation.md#srcscriptsvalidate-datasetts)

## 3. Script Reference

Executable repository scripts declare their options through the shared strict parser in
`src/lib/cli.ts`. Value options use `--name=value`; switches use `--name`. Unknown options,
positional arguments, empty/missing values, values on switches and duplicate singleton options
fail with the command's usage line before operational work. Explicit repeatable options, such
as `--keep-generation`, remain repeatable. Existing aliases and per-command npm environment
precedence are preserved. Use npm's `--` separator so arguments reach the script.
The host and container generation commands share one option declaration, and validation treats
`generator=` or `view=` inside a report path as ordinary path text.

The tables below name every npm script. The guide linked above each table documents the
options, outputs and mechanism of its commands; load it before changing or debugging one of
them. `npm run check:docs` fails when a script in `package.json` is missing from this section.

**Development and tests.** Test tiers are described in [Step 7](#step-7-tests-generatortestts).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite development server: the standards explorer at `/`, renderer previews at `/modules.html`, and the renderer behind native `test:sample` and `test:target` images. |
| `npm run build` | Production build of the explorer. Part of the CI gate. |
| `npm run preview` | Serves the production build locally. |
| `npm run test [-- <paths>]` | Unit tier, the fast development loop. Leaves out `*.it.test.ts` and `*.it.test.tsx`. |
| `npm run test:integration` | Integration tier: complete catalogs, real standard modules, end-to-end matching. |
| `npm run test:all` | Both tiers. The complete local and CI test gate. |
| `npm run test:coverage` | The complete suite with coverage, then the generator coverage gate. |

**Static checks, audits and repository tools.** Guide: [docs/harness/checks.md](docs/harness/checks.md).
When to run which gate: [inner loop and completion gate](#inner-loop-and-completion-gate).

| Command | Purpose |
| --- | --- |
| `npm run check [-- --spec=<module>]` | The full static gate: types, generator and view specs, label usage, documentation, standards specs, split integrity and strict annotation dependencies. |
| `npm run check:affected [-- --base=<git-ref>]` | The development delta gate: derives checks and related tests from the changed files. |
| `npm run check:types` | TypeScript compiler without output. |
| `npm run check:generator-view-specs` | Static contracts of every generator and view `spec.ts`. |
| `npm run check:labels` | Every label an implementation references is declared by its own `spec.ts`. |
| `npm run check:docs` | Documentation wiring: rule IDs, links, anchors, guide routing, this section and the agent permission list. |
| `npm run check:label-dependency-review` | Fails when the review data embedded in `docs/label-policy.html` is stale. See [concepts](docs/harness/concepts.md#capability-ownership-and-task-projection). |
| `npm run update:label-dependency-review` | Regenerates that review data after a change to the dependency or activation declarations. |
| `npm run audit:label-architecture -- --spec=<module>` | Report on label ownership, providers and cross-role overlaps for every matched tuple. |
| `npm run audit:scope-completeness -- --spec=<module>` | Review inventory of Scopes that matched tuples resolve, omit or add. |
| `npm run audit:label-dependencies -- --spec=<module>` | Annotation dependency audit over generated selections. |
| `npm run prune:temp` | Lists scratch entries in `temp/` and `src/temp/` untouched for 14 days; `-- --apply` deletes them. |

`src/scripts/validate-implementation-contracts.ts` has no npm script. `check:affected` runs it
for the changed files, and `check` applies the same checks through the generator and view spec
gate. The same guide describes it.

**Targets and matching.** Guide: [docs/harness/targets-matching.md](docs/harness/targets-matching.md).

| Command | Purpose |
| --- | --- |
| `npm run check:standards-spec -- --spec=<module>` | Target specs: unique IDs, distinct definitions, and a matching generator/view path for every active target. |
| `npm run show:matching -- --spec=<module>` | The matched generator/view pairs of the production-normalized targets. |
| `npm run test:target -- --target=<id> --spec=<module>` | One target end to end: matches, rejected pairs with reasons, sample keys and cache status. |
| `npm run report:matching-diff -- --spec=<module> --plan=<name>` | Matching snapshots before and after target edits, and their difference. |
| `npm run analyze:target-distinctness -- --spec=<module>` | Advisory comparison of target definitions that overlap or nearly coincide. |
| `npm run show:imp-todos` | Lists `implementationTodos` across target files. |
| `npm run show:ont-todos` | Lists `ontologyTodos` across target files. |

**Generation and stores.** Guide: [docs/harness/generation.md](docs/harness/generation.md).
Concepts: [docs/harness/dataset-identity.md](docs/harness/dataset-identity.md).

| Command | Purpose |
| --- | --- |
| `npm run generate:dataset -- --spec=<module> [--generator=X] [--view=Y] [--affected]` | Canonical generation in the pinned Docker renderer, into `out/dataset-<module>/`. `--rebuild-graph` and `--reset-graph` apply to full runs only. |
| `npm run generate:dataset:internal` | The orchestrator inside the container. The wrapper invokes it; direct host execution is rejected. |
| `npm run merge:dataset` | Builds the union dataset `out/dataset/` from every non-isolated standard. |
| `npm run prune:stores -- [--spec=<module>] [--explorer]` | Previews the cleanup of old immutable generations and shards of one standard, of the explorer blob pool, or both. |

**Validation, audits and reports.** Guide: [docs/harness/validation.md](docs/harness/validation.md).

| Command | Purpose |
| --- | --- |
| `npm run validate:dataset -- --spec=<module> [--generator=X] [--view=Y]` | Live Gemini VQA of generated images. Updates the cache and writes a report. |
| `npm run audit:dataset -- --spec=<module>` | Strict read-only audit of the whole dataset against its VQA cache. Never calls Gemini. |
| `npm run audit:dataset:report -- --spec=<module>` | The same audit as a diagnostic: findings do not change the exit code. |
| `npm run audit:images -- --spec=<module\|union>` | Image byte audit: identical PNGs with conflicting labels or across splits. |
| `npm run report:churn -- --spec=<module>` | Compares the VQA cache with a Git ref and classifies every changed image. |
| `npm run report:splits -- --spec=<module>` | Audits the train/validation split for leakage and redundancy. |
| `npm run report:coverage -- --spec=<module\|union>` | Markdown report of label and label-combination frequencies. |
| `npm run test:sample -- --sample="<sample_key>" --spec=<module>` | Replays one sample natively and compares its image hash with the cache. |

**Release artifacts.** Guide: [docs/harness/release.md](docs/harness/release.md), which also
describes the CI, deployment and release workflows.

| Command | Purpose |
| --- | --- |
| `npm run generate:asset-index -- --revision=<tag> --output=<path>` | Writes the released asset index that maps target label sets to samples. |
| `npm run validate:asset-index [-- --spec=<module>]` | Validates that index against the merged dataset. With `--spec`, also requires a released sample for every exact target permutation. |
| `npm run generate:label-lenses -- --output=<path> --revision=<tag>` | Writes the `label-lenses.json` catalog for a dataset revision. |
| `npm run validate:label-lenses -- --catalog=<path> --revision=<tag>` | Reconstructs the expected catalog and rejects any difference. |

**Standards explorer.** Guide: [docs/harness/standards-explorer.md](docs/harness/standards-explorer.md).

| Command | Purpose |
| --- | --- |
| `npm run generate:standards-explorer` | Regenerates the coverage snapshot that the explorer reads. |
| `npm run validate:coverage [-- --coverage-dir=<path>] [--rebuild-graph]` | Validates a coverage snapshot, by default `public/coverage/preview`, against the current checkout. CI passes `--rebuild-graph`. |
| `npm run update:standards-source -- --revision=<sha>` | Compares the tracked CCSS standards tree with an upstream revision; `--apply` replaces it. |

## 4. Module Structure & Authoring Rules

Adding content means creating two interconnected directories: a **Generator** (abstract
math, `src/generators/`) and a **View** (visual renderer, `src/visuals/views/`). Both are
organized into a 1-level category sub-directory structure:
`src/generators/<category>/<generator>` and
`src/visuals/views/<category>/<view>`.

The rules for authoring each file live in the reference library under
[`docs/`](docs/README.md), which is their single source of truth. Every rule carries a
stable ID — `SPEC-3`, `CHK-V6`, `IMPL-G2` — so skills and reviews cite one rule rather than
a section number.

| Artifact                    | Shared rules                                                | Generator                                                       | View                                                  |
|-----------------------------|-------------------------------------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| `spec.ts`                   | [spec-general.md](docs/spec-general.md)                     | [spec-generator.md](docs/spec-generator.md)                     | [spec-view.md](docs/spec-view.md)                     |
| `checklist.md`              | —                                                           | —                                                               | [checklist-view.md](docs/checklist-view.md)           |
| `generator.ts` / `view.tsx` | [implementation-general.md](docs/implementation-general.md) | [implementation-generator.md](docs/implementation-generator.md) | [implementation-view.md](docs/implementation-view.md) |

Competency target specs under `src/spec/` follow [target-spec.md](docs/target-spec.md).

## 5. How to Enrich the Dataset (Step-by-Step Guide)

To add a new mathematical concept or visual style to the dataset, follow this step-by-step workflow:

### Step 1: Define the Pedagogy
Declare target specifications in the appropriate target file under `src/spec/<module>/`, building permutations with `DatasetPermutationBuilder`.

The export contract, content-hash id semantics, gap dispositions, rule against stretching labels, and requirement that every active label have observable classification evidence (`TSPEC-13`) are specified in [docs/target-spec.md](docs/target-spec.md).

### Step 2: Analyze Matchings
Run `npm run show:matching -- --spec=<spec_module>` to inspect the complete matched-pair set. Confirm both that the intended path exists and that every additional pair is a genuine realization. Use `--raw` only when tracing an overlapping source definition that production deduplicates.

### Step 3: Decide Next Steps
- **Case A: Both Match (100% Match):** If the intended generator-view path matches and every additional match is genuine, the dataset pipeline can generate the target without a new module.
- **Case B: No Matching Generator:** Add a generator capability by extending a coherent existing module or creating a new module according to `IMPL-7`.
- **Case C: No Matching View:** Add a view capability by extending a coherent existing task or creating a new leaf according to `SPEC-V6` and `IMPL-7`.
- **Case D: Matches Exist but Lack Capabilities:** Extend `generalLabels` or a schema only when the module can truthfully support the capability with a surgical change. Otherwise, add the missing role rather than broadening an unrelated contract.

### Step 4: Scaffolding (If Needed)
Follow `IMPL-6` and `IMPL-7` in [docs/implementation-general.md](docs/implementation-general.md). Reuse or extend a module only while its task family, payload boundary, and implementation remain coherent; scaffold a separate role when those boundaries are crossed.

### Step 5: Declaring Capabilities (`spec.ts`)
Create or update the `spec.ts` files for both your generator and visual view, per [docs/spec-generator.md](docs/spec-generator.md) and [docs/spec-view.md](docs/spec-view.md), with the shared rules in [docs/spec-general.md](docs/spec-general.md).

Use [docs/label-architecture.md](docs/label-architecture.md) to assign each target claim and
applicability condition to the correct construct before editing declarations. Then apply the
normative Audit sections of the three spec references; do not infer ownership from a label's
dimension or from an existing match.

### Step 6: Implementation
Implement `generator.ts` per [docs/implementation-generator.md](docs/implementation-generator.md) and `view.tsx` per [docs/implementation-view.md](docs/implementation-view.md).

Use [docs/label-architecture.md](docs/label-architecture.md) for the payload/projection boundary,
then follow the implementation references' Audit sections. If the shared problem contract changes,
adopt both roles under `IMPL-G6` and `IMPL-V8` before treating the change as complete.

The determinism rule that breaks things silently is `IMPL-V6`: every randomized visual decision must derive from `payload.seed`. Known unseeded APIs fail the source check; less obvious entropy still requires review because it can invalidate the VQA cache.

### Step 7: Tests (`generator.test.ts`)
Write unit tests per `IMPL-G5` in [docs/implementation-generator.md](docs/implementation-generator.md), then run `npm run test` to verify.

`npm run test` is the fast development loop and excludes `*.it.test.ts` and `*.it.test.tsx`.
Put tests that traverse complete catalogs, load real standard modules, or exercise end-to-end
module matching in those integration files; run them with `npm run test:integration`.
`check:affected` selects related tests from both tiers. Use `npm run test:all` as the complete
local and CI gate. `npm run test:coverage` also runs the complete suite before checking
generator coverage.

The tier definitions live in `vite.config.js`. Unit mode shares modules between files and
resets the random seed to 42 once per file through `src/test/setup.ts`; the random stream
continues between tests within that file. Files with direct `vi` or `vitest` module-mocking
calls (including dynamic mocks and module resets) are discovered into a separate isolated
project. Keep those calls explicit in the test file so discovery can recognize them, and
restore spies and stubbed globals in cleanup hooks. Integration mode, the complete gate,
coverage and direct Vitest calls retain per-file isolation. To probe file-order dependence,
run `npm run test -- --sequence.shuffle.files --sequence.seed=42`.

### Step 8: Final Verification

Follow the review order in [docs/label-architecture.md](docs/label-architecture.md) when assigning
a failure. The operational gates then run from static contracts to the released artifact:

1. **Source and static truth:** run `npm run check` (or its focused type, generator/view-spec,
   label, and standards-spec checks).
2. **Composition truth:** run `npm run show:matching -- --spec=<spec_module>` and confirm every matched
   generator/view pair is semantically valid. Use `--raw` only for source-definition diagnosis.
3. **Rendered truth:** canonically regenerate and validate the affected real-standard scope.
   Generation proves render totality; VQA proves that the final artifact observably supports
   the complete matched conjunction:
   ```bash
   npm run generate:dataset -- --spec=<spec_module> --generator=X --view=Y
   npm run validate:dataset -- --spec=<spec_module> --generator=X --view=Y
   ```
4. **Dataset integrity:** run `npm run report:churn -- --spec=<spec_module>` and
   `npm run report:splits -- --spec=<spec_module>`. Determinism and split integrity are independent of
   whether individual images look correct.
5. **Complete gate:** before publishing, run full canonical generation and any required live
   validation, then require `audit:dataset`, `report:splits`, and `check` to pass. Build the
   union with `merge:dataset`, generate the release asset index and `label-lenses.json` using
   the candidate tag, and run their validators against the same source revision. Tag creation
   comes only after exact target-to-released-sample coverage and catalog provenance pass.

## 6. Efficient Development & Debugging Iteration

The pipeline is built so that a code change only invalidates the samples it actually touches, and every sample can be reproduced in isolation. Use these workflows to keep iteration cheap:

### Debugging one target (new targets, matching issues, cache questions)
```bash
npm run test:target -- --target=<target-id>~<label-hash> --spec=<spec_module> --render
```
Shows the matched tuples, why near-miss pairs were rejected (`unsupported-label` / `rejected-label` with the offending label), the exact sample keys/seeds/data the pipeline would produce, their status in the VQA cache, and (with `--render` and `npm run dev` running) the rendered images in `out/target-test/`.

### Fixing a failed validation
Every failure in the timestamped report printed by `validate:dataset` includes its sample identity and a ready-to-run command:
```bash
npm run test:sample -- --sample="<sample_key>" --spec=<spec> --no-validate
```
Use this native replay to inspect the exact image and payload and compare its hash with the cache. It never updates the cache. After fixing the defect, canonically regenerate the affected real-standard generator/view scope and run scoped `validate:dataset`; that is the cache-producing verification path.

### Checking cache health after a regeneration
```bash
npm run report:churn -- --spec=<spec_module>        # compares working tree vs HEAD
```
The report joins old and new cache entries on `sample_key` and flags identities whose image changed. Expected: churn only in the modules/views you touched. **Churn in unrelated samples is a determinism regression** — the classification (render change vs. attempt shift vs. seed scheme change) tells you where to look.

### Checking split integrity after a regeneration
```bash
npm run report:splits -- --spec=<spec_module>
```
Churn tells you whether the *images* moved; this tells you whether the *split* is still sound. Cross-split leakage and within-split redundancy fail the run — they make validation metrics optimistic. Coverage warnings are informational: a view whose content space is too small to yield a second distinct problem legitimately has no validation sample. Also runs as step 6 of `npm run check` for every spec that has a generated dataset.

### Inner loop and completion gate

The skills that change modules or targets share this procedure. Each skill adds only its own
scope.

**Inner loop.** Run it after each change. Nothing in it runs the full repository check, and
the delta gate runs the whole test suite only when the changed files include `vite.config.js`,
`package.json` or `package-lock.json`.

1. Run the delta gate:
   ```bash
   npm run check:affected -- --base=<start-commit>
   ```
   It derives type checks, related tests from both test tiers, spec, label, documentation and
   coverage checks, and the affected production specs from the changed files. It prints the
   plan with the causal files for every check, then runs it. Without `--base` it compares the
   working tree with `HEAD`: it sees uncommitted and untracked files only, and with nothing
   uncommitted it prints an empty plan and exits successfully without running a check. Record
   `git rev-parse HEAD` before the first edit and pass it as `--base=<git-ref>` whenever work
   is committed along the way. `--plan-only` prints the plan and stops. `--files=a,b` replaces
   Git discovery with an explicit list.
2. While editing one module, rerun only its tests:
   ```bash
   npm run test -- src/generators/<category>/<generator>/ src/visuals/views/<category>/<view>/
   ```
   Many views keep their tests beside the category (`src/visuals/views/<category>/*.test.tsx`),
   not in the leaf. When the leaf filter reports no test files (exit 1), or runs only the
   generator's tests, add those category-level files to the filter or rely on the delta gate,
   which selects them through the import graph.
3. Regenerate, validate and compare the affected real-standard scope:
   ```bash
   npm run generate:dataset -- --spec=<spec_module> --generator=<generator> --view=<view>
   npm run validate:dataset -- --spec=<spec_module> --generator=<generator> --view=<view>
   npm run report:churn -- --spec=<spec_module>
   ```
   Generation rejects an explicit scope that omits affected pairs; `--affected` in place of
   the two filters lets the dependency graph select them. `report:churn` also compares with
   `HEAD` by default; pass `--ref=<git-ref>` once cache records are committed.

**Completion gate.** Run it once when the work is finished, in this order:

```bash
npm run test:all
npm run generate:dataset -- --spec=<spec_module>
npm run validate:dataset -- --spec=<spec_module>
npm run audit:dataset -- --spec=<spec_module>
npm run report:churn -- --spec=<spec_module>
npm run report:splits -- --spec=<spec_module>
npm run check -- --spec=<spec_module>
npm run merge:dataset
```

`test:all` is the complete test run that the inner loop leaves out. Skip `merge:dataset` when
the spec declares `isolated = true` (`TSPEC-10`).

A passing local `npm run check` is not the CI gate. On every push to `main`, the
`Validate Main` workflow runs `npm run build` and `npm run test:all` before
`npm run check -- --spec=ccss`. It then generates a preview coverage projection with
`npm run generate:standards-explorer` and checks it with `npm run validate:coverage`, both
with `--rebuild-graph`.

### Rules that keep invalidation minimal
- **Batch pixel-affecting changes** (view code and shared components) and regenerate once — every regeneration+validation cycle costs LLM calls for all changed images.
- **Checklist edits do not require rendering**: the VQA context hash covers the central checklist plus the selected leaf checklist. Editing the central checklist re-validates every sample; editing one leaf checklist re-validates only that view.
- **Authored VQA context is automatic; evaluator machinery is explicit**: checklist, ontology-definition, label, image, and system-prompt edits change graph keys. Development runs detect changed files in the import closure of the generation and validation scripts and require an explicit full `--rebuild-graph`; the advisory guard does not change artifact keys. Its two limits, and the identity bump or `--reset-graph` they need instead, are listed under [development no-op detection](docs/harness/dataset-identity.md#specs-and-the-union-dataset). After response-schema, pass/fail, model, or validation-pipeline changes that can alter behavior, the engineer or agent rebuilds the graph explicitly and uses `--force` when the same images require fresh Gemini judgments.
- **All view entropy comes from `payload.seed`** (`IMPL-V6`) — breaking this makes renders order-dependent under the concurrent worker pool and poisons the cache non-deterministically.
- **No timing-dependent pixels** (`IMPL-V7`) — pages are reused across renders, so an animation state or an unloadable async resource makes pixels depend on render order.
- **Pin the Playwright/Chromium version**: cache keys are pixel hashes, so a browser upgrade re-rasterizes everything. Treat browser bumps as deliberate full-invalidation events.
- **Spec edits invalidate only what they change** (`TSPEC-5`) — target ids are content hashes of their label set, so editing one permutation regenerates exactly that permutation and leaves every other id, seed and cached sample untouched. (Val-split membership is also id-derived, so a changed permutation may switch splits.)

### After changing the harness

A change under `src/lib`, `src/scripts`, `src/validation`, `src/types` or the build and render
configuration can alter generated artifacts without touching an authored module. Before running
generation or validation after such a change, load
[docs/harness/harness-changes.md](docs/harness/harness-changes.md). Its table names, for each
kind of change, the constant or mechanism involved and what to run. `/update-harness` walks
through the steps.

## 7. Autonomous Agentic Loops & Orchestration Workflows

The repository provides eleven project skills under `.agents/skills/`. Each skill's `SKILL.md` is
the authoritative workflow; the reference library in [docs/](docs/README.md) remains authoritative
for authoring rules. Skills load those references and cite stable rule IDs instead of copying their
normative text.

| Command | Workflow |
| --- | --- |
| `/create-spec-from-standard {standardId\|targetFile}` | Create a reviewed two-pass target plan, then implement the approved standard spec. |
| `/implement-spec [{specModule}]` | Resolve reviewed `implementationTodos` through contract-first module work and production verification. |
| `/update-ontology [{specModule}]` | Turn authored `ontologyTodos` into formal ontology-repository issues. |
| `/fix-spec [{specModule}] [--generator=X] [--view=Y]` | Triage and repair matching, generation, rendering, VQA, and determinism failures for existing matches. |
| `/release-dataset [releaseTag]` | Prepare, validate, publish, monitor, and verify a dataset release. |
| `/update-gen {moduleName}` | Update one generator and adopt every affected consuming view. |
| `/update-view {viewName}` | Update one view and adopt producing generators when its mathematical contract changes. |
| `/review-gen [{moduleName}] [--file=spec\|code]` | Audit generator specs or implementations against the relevant reference Audit sections. |
| `/review-view [{viewName}] [--file=spec\|checklist\|code]` | Audit view specs, checklists, or implementations against the relevant reference Audit sections. |
| `/archive-plan [planPath]` | Archive completed architecture, design, structure and harness changes as chronological history; preserve genuine follow-ups. |
| `/update-harness [{change}]` | Change shared harness machinery: classify the change, test it, choose identity bump or graph rebuild, and confirm the effect on every generated dataset. |

A skill directory name may differ from its command name; the `name:` field in `SKILL.md`
determines the command. Read the selected skill completely before acting. For cross-role label or
payload decisions, load [docs/label-architecture.md](docs/label-architecture.md); for exact rules,
load the references routed by [docs/README.md](docs/README.md).
