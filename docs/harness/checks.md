# Static checks, audits and repository tools

The full and the delta gate, the individual static checks, the label audits and scratch
cleanup. Load this before changing a check or when a gate reports something you need to
interpret. The gates to run, and when, are in
[the content-authoring workflow](../content-authoring.md#inner-loop-and-completion-gate).

## Human approval for policy changes

Before changing how agents work or how the repository judges a contribution, describe the specific files, the proposed change, and what it would allow or reject. Obtain a human's explicit approval for that scope. A human request that already specifies the action is sufficient. If the proposed change grows beyond that decision, ask about the additional scope before editing.

Start every review by identifying the base revision. For a PR use its target branch, and for work already merged to `main` use the commit before the change. Inspect the Git path lists below before executing code from the candidate. If the command, permissions, detector, classification rules or their dependencies have changed, run the previously approved detector from a trusted checkout while your working directory is the candidate repository:

```sh
node <trusted-checkout>/src/scripts/review-policy-changes.ts --base=<base-commit>
```

Otherwise run the inventory from the repository root as below. Use the whole change even for a review of a single generator or view. The default `HEAD` covers local edits only. Repeat `--file` to include proposed paths before editing, including a Git-ignored local agent instruction or permission file. Rerun the inventory if the diff changes.

```sh
npm run review:policy -- --base=origin/main
npm run review:policy -- --file=lint/module-dependencies.config.js
```

The report lists each matching path and its reason. It covers the branch diff from the merge base, staged and unstaged changes, and untracked files visible to Git. Both sides of a rename are considered. For example, changing which modules may import each other requires approval of the [Biome dependency configuration](../../lint/module-dependencies.config.js). Other examples include agent skills and permissions, package scripts and dependencies, CI gates, authoring rules, and the checklists used to judge generated images. The [path inventory](../../src/lib/review-policy-files.ts) defines the deterministic matches. Also flag a change outside those paths if the diff itself weakens an acceptance criterion, such as removing a failing assertion to make a change pass.

For independent inspection, use the four Git commands below. Disabling rename detection exposes both paths of a move. On first adoption, inspect these paths against the rule inventory and have a human confirm changes to the detector itself. Report any comparison you could not verify.

```sh
git diff --no-renames --name-status <base-commit>...HEAD
git diff --no-renames --name-status --cached
git diff --no-renames --name-status
git ls-files --others --exclude-standard
```

In the review report, list each flagged action, its effect and the human decision or approval reference. Mark unresolved actions **pending human approval** and continue independent review work. A successful command only confirms the inventory ran. Record **no policy changes** when the inventory and diff support that conclusion. Reuse an existing approval for the same action across parent and leaf reviews.

## `src/scripts/check-all.ts`
Run `npm run check` for the whole repository. Pass `-- --spec=<module>` to select the standards checks. The command checks TypeScript, [module imports](#module-imports), generator and view specs, label usage, documentation references and competency standards.

[Generated checks](../../src/lib/evidence-checks.ts) use one snapshot. In a clean checkout without a store the command explicitly reports source-only results. Use `npm run check -- --require-evidence` after restoring or generating data. A partial store, broken pointer or invalid manifest fails. Use `npm run check -- --source-only` to check unpublished sources independently. The two options are mutually exclusive.

The shared checks require all non-isolated consumers and verify every current binding before applying a spec filter. By default they also include active isolated consumers. The split check inspects physical pairs once across the selection, including image digests, leakage and redundant tasks. Strict annotation checks evaluate each physical row once, retain its owner and check the current selections of every consumer. Counts per consumer overlap. The physical total counts each sample once. Independent dataset folders do not affect discovery.

*   **Execution model**: TypeScript and documentation validation run in separate child processes. The docs process handles network responses while the main process works on catalogs. The remaining checks share the main process. They reuse imported specifications and model catalogs, and the dataset checks share one pin across the selected standards. Step reports print in order, including each documentation warning at its original place in the report. The final failure summary names every failed step. The catalog loader emits import warnings as they occur.
*   **The full and affected checks** use `vite.node.config.js` with the `src` root and a separate cache in `temp/vite-node/`. The standalone lint command runs Biome with the root `biome.json`. Development, rendering, builds and Vitest use `vite.config.js`.

## `src/scripts/check-affected.ts`
*   **Execution**: `npm run check:affected [-- --base=<git-ref>] [--files=<comma-separated-paths>] [--plan-only] [--rebuild-graph]`. Use `--full` to delegate explicitly to `npm run check`. Standards validation always matches current sources. The gate continues accepting `--rebuild-graph` for compatibility.
*   **Function**: The development delta gate. It combines committed changes from `--base`, working-tree changes, and untracked files; maps each changed root to type checking, Vitest's related-test graph, scoped implementation contracts, generator/view specs, label checks, documentation, scoped generator coverage, and affected production specs; and prints every causal file before executing. Changed generator sources, including specs, domain and profile files, and category helpers, get fresh per-file coverage from related tests across all tiers. The planner and Vitest share the coverage globs in `src/lib/generator-coverage.ts`. For a changed `generator.ts`, its declared `ProblemGenerator<T>` output is compared with the Git baseline: a changed or unparseable contract schedules pair and active-standard checks, while a proven implementation-only edit keeps the cheap route. Implementation source checks are scoped to changed files and their module owners. Package and lock changes run the entire isolated test suite and trigger matching/label checks and all production specs; dataset generation independently detects exact ontology provenance and reconstructs the graph. The explorer-only canonical standards tree does not trigger dataset validation. All affected production specs are validated in one process against one cached catalog. A requested full check is never an implicit fallback.
*   **Vite configuration**: A change to `vite.node.config.js` schedules generator and view spec checks, label checks, documentation checks, and production standard validation. A change to `vite.config.js` runs the entire isolated test suite because the config governs test discovery and execution. A change to `package.json` or `package-lock.json` does the same, because an installed dependency such as Vitest, React or the `edugraph-ts` ontology can reach any test without an import edge Vitest can follow. `FULL_TEST_SUITE_FILES` in `src/lib/development-plan.ts` lists these files.
*   **Test workers and timeouts**: Test commands use the shared Vitest worker limit of 80% of available CPUs. Integration tests default to 10 seconds in integration-only, complete-suite, coverage and affected runs. Unit and proof tests default to 5 seconds. Per-test timeouts and explicit CLI overrides still apply.
*   **Path-referenced tests**: Vitest's related-test graph follows imports only, so it misses tests that use a file by path, such as a spawned script, a fixture, a golden snapshot or a spec loaded by path. Before planning, the command scans every test for quoted repository paths, either from the root (`src/...`) or relative to the test (`./`, `../`), and ignores import and mock specifiers. A changed file then selects every test that names it, listed in `test_files` with a `test:<path>` reason. This applies to non-source files too: a change to `src/lib/fixtures/dataset-manifest.graph.json` alone runs `dataset-manifest.test.ts`. Changing either annotation audit entry file also selects the audit command integration test explicitly. The scan covers about 1,100 tests in about 0.2 s. The gate passes `--update=none` to Vitest, so it never writes snapshots: a missing or deleted golden fails instead of being recreated.
*   **Long path lists**: Steps receive changed paths as arguments: the related-test inputs and coverage includes for Vitest, and `--files=` for implementation contracts and generator coverage. Windows limits a command line to 32,767 characters, which a change of a few hundred files exceeds. A step whose command would exceed the 24,000-character budget in `src/lib/argument-file.ts` therefore starts `src/scripts/run-argument-file.ts` instead. That launcher reads the module and its arguments from a JSON file under `temp/check-affected/`, sets `process.argv`, and imports the module, so the step parses the same arguments as on a command line. The gate deletes the file when the step ends. Shorter commands run directly.

## Module imports

`npm run lint` runs Biome on tracked and untracked JavaScript and TypeScript visible to Git, including tests and build configuration. Review the dependency table, public interfaces and restrictions in the module dependency configuration. To lint specific files, run `npm run lint -- --files=src/lib/cli.ts,src/scripts/check-all.ts`. [Module dependency configuration](../../lint/module-dependencies.config.js) · [Architecture guide](module-dependencies.md)

`npm run check` lints the full source set. `npm run check:affected` usually lints changed importers. Changes to the lint rules, configuration or file discovery select the full set. [Affected check planner](../../src/lib/development-plan.ts)

Biome classifies the importer and its dependency using the first matching role in the configuration. The importer's row lists the roles it can use. Additional rules cover dependencies confined to one content module and imports allowed only for types. The same checks apply to re-exports, so a public interface cannot re-export private harness or content code. [Module dependency configuration](../../lint/module-dependencies.config.js)

Biome 2.6.10 supplies an absolute importer path. The rule derives the checkout root from its own source location in Biome's JavaScript stack to classify paths relative to the repository. When upgrading Biome, run the native rule tests to verify this lookup on the new runtime. [Dependency rule](../../lint/module-dependencies.js) · [Native rule tests](../../src/lib/biome-script-imports.test.ts)

### Script entry points

For a script import, move the reusable part into `src/lib/` and import it there. Exercise the command itself through its CLI. For a JSDoc type import, put the importing code in a TypeScript module and use `import type`. For a fixed URL import, pass the module path directly to `import()`. [Module dependency rules](module-dependencies.md#static-enforcement)

## Type Checking (`npm run check:types`)
*   **Execution**: `npm run check:types` (or `npx tsc --noEmit`)
*   **Function**: Runs the TypeScript compiler in non-emitting incremental mode to find and report type errors across all generators, renderers, scripts, schemas, and test suites. Reusable state is written only under ignored `temp/typescript/`; a clean CI/release checkout still performs the complete linear check.

## `src/scripts/validate-docs.ts`
*   **Execution**: `npm run check:docs`
*   **Documentation checks.** The validator checks local files, links, heading anchors and rule citations. It rejects undefined or multiply defined rule IDs, missing Audit sections in rule references and harness guides absent from the [task index](../README.md#which-files-to-load). It warns about uncited rules in their own Audit section, unlisted rule references and machine-specific file links.
*   **Discovery and roles.** The gate reads `AGENTS.md`, the root README and Markdown under `docs/` and `.agents/skills/` recursively, skipping directory links. Only rule references define local IDs and require Audit sections. The index, command reference, authoring workflow, harness guides, plans, history and skills can cite those IDs. The standalone, full and CI checks share this validator. Edits to discovered Markdown or to the validator, discovery, runner or entry point schedule the affected check.
*   **Command reference.** The [command reference](../commands.md) is required. Each table row names its script as `npm run <script>` in the first cell. The gate compares those names with `package.json` and reports missing or obsolete entries. A change to `package.json` also schedules the check.
*   **Agent permission list**: `.agents/config.json` pre-approves every npm script for coding agents, including the ones that delete or rewrite files. The gate fails when the list and `package.json` diverge: an entry for a script that no longer exists, a script without an entry, or a duplicate. Each error names the entry to add or remove. Only entries of the form `command(npm run <script>)` are checked; `src/lib/agent-permissions.ts` owns the comparison. Affected checks schedule the gate for a change to either file.
*   **External documents**: HTTP(S) links to Markdown files are fetched once per document per run, with a five-second timeout. GitHub `blob` links use the raw document at the linked revision. Fetch failures and missing headings produce warnings, not validation errors. Remote content is not traversed recursively or imported into the local rule catalog; other external URL formats are left unchecked. URL paths are never interpreted as local `docs/` references, and no sibling checkout is needed.

## `src/scripts/validate-generator-view-specs.ts`
*   **Execution**: `npm run check:generator-view-specs`
*   **Function**: Enforces the static generator/view contracts from [docs/spec-general.md](../spec-general.md), [docs/spec-generator.md](../spec-generator.md), and [docs/spec-view.md](../spec-view.md). It rejects redundant or overlapping positive declarations, incorrectly placed deduction operators, inline or prematurely executed resolvers, generator-owned Abilities, cross-pair schema parameter duplication, Abilities in `rejectTargetLabels`, unsupported pair-level `requireTargetLabels`, and contradictory required/rejected declarations. It also checks every leaf's file/export inventory and implementation source boundaries; dynamic source forms that cannot be proven receive review warnings. Label-bearing mechanisms are dimension-neutral; semantic ownership rules determine which declarations are valid. Output goes to the console; redirect it to `temp/` if you need to keep it.
*   **Shared ownership gate**: `spec-ownership.ts` supplies the same deterministic D4 diagnostics to this command and the architecture audit. It checks every module's invariant and schema declarations, including unmatched modules, and all four declaration combinations on every pair admitted by the existing compatible-pair index. Equality and specialization overlap apply across dimensions; structural relations and related schema alternatives alone are not conflicts. Each issue has a stable code and identity, rule IDs, full ontology IRIs, and exact module/declaration/parameter references. Referenced ancestry and per-module indexes are reused during the operation, with work counters covering declarations, ancestry, pair edges, and findings. The command and `npm run check` share `validateSpecs` from `generator-view-spec-validation.ts`. Schema export discovery shares the model catalog's naming convention, including numeric module names. Affected checks invoke the standalone command. Changes to the shared validator, discovery helper, or command implementation schedule the relevant gates.

*   **Shared applicability gate**: `spec-contracts.ts` supplies D5 diagnostics to the command and architecture audit. It groups the same compatible-pair index by view and reuses each pair's supported-label closure. Contradiction checks test whether a requirement equals or specializes a rejected label; they return both full IRIs with `SPEC-V3`/`SPEC-V7` references. Missing compatible generators, missing pair support, and Ability rejections remain failures even for views with no current matching target. Work counters record declaration, pair, rejection, and support lookups. Full, affected, and CI checks use this same gate.

## `src/scripts/check-labels.ts`
*   **Execution**: `npm run check:labels`
*   **Function**: The label usage check, which also runs as a step of `npm run check` and of `npm run check:affected`. For every generator and view leaf it collects the `Area.`, `Scope.` and `Ability.` references in `generator.ts` or `view.tsx`. It fails for each referenced label that no label in the module's own `spec.ts` satisfies, counting `generalLabels` and schema labels. It prints the offending references as JSON, or `ALL GOOD`.

## `src/scripts/validate-implementation-contracts.ts`
*   **Execution**: `npx vite-node -c vite.node.config.js src/scripts/validate-implementation-contracts.ts [--files=<comma-separated-paths>]`; normally run through `npm run check` or `npm run check:affected`.
*   **Function**: Checks implementation code and reachable local helpers for raw label reads, spec-driven task decisions, generator-authored annotations, and known unseeded entropy APIs. With changed files, direct entry edits scan only their modules; shared-helper edits resolve affected owners through the source graph. Nonempty generator schemas are checked for entry validation, with unproven ordering reported for review. The full spec gate also runs these checks and separately validates file/export inventory, view payload mappings, and checklist form.

## `src/scripts/audit-label-architecture.ts`
*   **Execution**: `npm run audit:label-architecture -- --spec=<module> [--output-dir=<path>] [--strict]`
*   **Function**: Writes deterministic `audit.md` and `audit.json` reports containing target dimension cardinalities, every matched target-label provider down to `generalLabels` versus schema parameter, schema dimensions, Ability-parameterization signals, positive cross-role overlaps, raw-label implementation access, learner-action payload-field candidates, applicability/boundary declarations, view-owned Areas, and the exact production tuples affected by each finding. Default output is `temp/label-architecture/<spec>/`. The default is a review report; `--strict` makes every finding classified as a violation fail the command.
The audit matches current targets against the indexed model catalogs on every run. The shared model-source index discovers imported implementation closures. The same syntax-aware implementation scanner used by the gate analyzes those files. Learner-action payload-field names remain review signals, not proof of a violation. Ontology resolution in `withConfig` remains infrastructure rather than an implementation finding. Structured work counters and synthetic growth tests cover the linear tuple-index, capability-closure, provenance, overlap, import-graph, and source-read paths. No graph-schema change or dataset invalidation is required.
*   **Ownership findings**: D4 findings embed the shared `ownership` diagnostic and point to the relevant spec files. They include invariant redundancy and schema/invariant overlap within either role as well as generator Abilities and cross-role conflicts. Reusing matched tuples affects provenance reporting only; it never skips declaration checks or restricts ownership validation to currently matched targets. Existing semantic review items and heuristic signals retain their classifications.

*   **Applicability findings**: D5 findings embed the shared `applicability` diagnostic, identify the view spec, and include pair references for missing support. Graph reuse does not suppress contradictory or unsupported declarations. Reviews of whether preconditions are appropriate and exclusion boundaries are complete remain advisory.

*   **Payload compatibility**: the shared parsed type graph expands explicit aliases and nested
    named unions once. Both direct and indexed matching require every generator member to be
    accepted by the view. Missing/unrecognized mappings fail the module inventory and cannot
    match; target requirements do not narrow output types. Compatible-type postings are cached,
    avoiding a comparison of every generator with every view. A matching-policy epoch change
    affects plan identity. Reconcile the shared graph after changing the matching policy.

## `src/scripts/audit-scope-completeness.ts`
*   **Execution**: `npm run audit:scope-completeness -- --spec=<module> [--output-dir=<path>]`
*   **Function**: Writes a deterministic review inventory, `inventory.md` and `inventory.json`, to `temp/scope-completeness/<spec>/` by default. It resolves one seeded configuration per matched tuple, so it is an inventory and not an exhaustive proof. It lists Scopes that share a resolved schema value with other labels but are absent from the pair's resolved labels, resolved Scopes the target does not require, and resolved Scopes that are more specific than the target's. It uses one fresh indexed match against current sources. Findings are for review and never fail the command.

## `src/scripts/audit-label-dependencies.ts`

* **Execution**: `npm run audit:label-dependencies -- --spec=<module> [--strict] [--max-selections=<1..4096>] [--output-dir=temp/<directory>]`.
  The npm command and direct `vite-node` entry accept the same flags. The standalone audit reads the selected standard's references at the verified pin. The repository check shares physical evaluations across consumers and includes any unreferenced companion mode. Both guard report publication against a changed pin.
* **Function**: Writes deterministic `audit.json` and `audit.md` under
  `temp/label-dependencies/<module>/`. The repo-local graph in `src/validation/label-dependencies.ts`
  declares facet obligations. Its pure evaluator applies completeness checks only when at least
  one resolved Area belongs to Arithmetic or Intuitive Mathematics and every resolved Area belongs
  to those roots or Formal Mathematics. `anyAreasWithin` and `allAreasWithin` declare the two
  conditions; shared ancestry qualifies and purely formal contexts do not activate completeness.
  Label-family triggers then check required annotation groups. Explicit incompatible claims and
  final-set defects are checked in every domain. These checks use annotations and ontology membership only.
* **Subjects**: Fresh matching supplies authoritative generation plans. The audit enumerates
  complete assignments from retained correlated groups and independent domains, bounded per
  tuple; an oversized space is explicitly uninspected. Stored rows are read through the logical
  dataset snapshot in both splits. Every eligible stored annotation set is checked. Targets remain partial requests.
  Range completeness checks assess label presence only and never calculate replacement bounds.
  Algebra exemptions suppress required range/sign/zero coverage without rejecting supplied claims.
* **Configuration inference**: Report schema version 4 retains `declaredLabels` and records
  `annotationResolution` separately from label-assignment enumeration. Reviewed singleton
  resolver contracts allow exhaustive evaluation of actual inferred outputs. Unknown complete
  configurations remain pending, retain their declaration findings and block source readiness;
  `produces` alone closes nothing. Runtime sampling and scope inventories are not exhaustive
  proof. Stored rows are assessed as persisted, without applying current source inference.
  Both planned and direct resolution run owner inference before generation; replay recomputes
  outputs, and artifact identities include inference source and output ontology dependencies.
  After this pipeline machinery changes, use `--rebuild-graph` at source readiness before VQA.
* **Provenance**: The audit checks row/sample-key identity and recovers the complete resolved
  Area conjunction from the recorded generation selection. It never reconstructs mathematical
  payloads or executes generators. Reports retain target associations and bind policy identity
  to the graph, evaluator, and ontology. Nonexhaustive subtype selectors, such as unit/nonunit
  fractions and the currently cataloged decimal precisions, are outside the graph's requirements.
* **Enforcement**: The default command remains report-only. `--strict` uses the versioned
  annotation policy and adds an enforcement summary to both reports. Missing non-range
  dependencies fail for eligible finalized samples. Supplied contradictions and noncanonical sets fail in every domain,
  as do invalid contexts, structural row/contract failures, missing snapshots, and incomplete
  selection enumeration. Admitted-selection omissions remain advisory in the static report;
  strict completeness applies to actual artifact annotations. Selection conflicts and invalid
  contexts fail. Missing range coverage remains report-only; invalid supplied range claims are not exempt.
  Enforcement schema version 3 separates `suppliedLensIds` from `activeLensIds`. The latter
  also includes reviewed empty families on valid, finalized samples. The
  [task rules](../../src/validation/lens-supervision.ts) constrain generator, view and
  resolved Area combinations, with a separate width obligation for each explicit integer
  division role. `obligations` identifies the rule and expected family or member.
  `advisories` records unmet report-only checks. `lens_policy_hash` identifies the catalog
  and `coverage_hash` also covers dependency evaluation and the versioned task rules.
  LD-SELECTION-01 checks every recorded invariant and selected lens member against the
  final labels. A supplied specialization may cover its ancestor. Removing all numeric
  or operand claims together still fails if the recorded selection requires them.
  Missing provenance, exemptions and unresolved omissions never activate an empty family.
* **Area provenance**: Operational rows record `resolved_areas` as the sorted unique full IRIs of explicit resolved Area claims, before final projection. Stored inspection validates this context against the recorded plan and final annotations. Legacy rows fall back to plan selections and final Areas; their old format cannot recover a removed inferred Area. The accepted migration baseline contains no such case. Published training rows and replay receipts are unchanged.
* **Shared gates**: Generation checks resolved annotations before retries, fallback, or
  deduplicated reuse can hide a contract failure. Shared standards checks enumerate selections
  without inspecting payloads. Repository checks audit generated snapshots. Dataset validation
  applies the gate before cached or live VQA, using the same immutable snapshot. Union merge
  validates every source snapshot before replacing the existing union and retains those same
  snapshots through publication. Reports write only under `temp/`; the audit performs no
  rendering or VQA calls. The design decisions are in the [dependency history](../history/008-label-dependencies.md).

## `src/scripts/link-claude-skills.ts`
*   **Execution**: Runs automatically through the `SessionStart` hook in `.claude/settings.json` whenever a Claude Code session starts or resumes. The hook uses the exec form, `command: "node"` with the script path in `args`, so no shell runs it. A plain command string would run in PowerShell on Windows machines without Git Bash, where `$CLAUDE_PROJECT_DIR` expands to nothing. To run it by hand, use `node src/scripts/link-claude-skills.ts`.
*   **Function**: Agent skills live only in `.agents/skills/`, which Codex and Antigravity read. Claude Code reads only `.claude/skills/`, so the script makes `.claude/skills` a link to `.agents/skills`: a junction on Windows, which needs no administrator rights or Developer Mode, and a relative directory symlink elsewhere. Edit skills only in `.agents/skills/`; the link shows every change at once. A skill's folder name must equal the `name` in its `SKILL.md`, because tools differ in which of the two becomes the command.
*   **Safety**: The script does nothing when the link is already correct and replaces only a link that points elsewhere or dangles. It never removes a real directory or file at `.claude/skills`; it reports one instead. It always exits successfully, so a failure cannot block a session. When it creates a link it prints one line, which Claude receives as session context.
*   **Git**: `.claude/settings.json` is the only tracked file under `.claude/`. The link, `settings.local.json` and Claude's worktrees stay ignored, so every clone creates its own link on its first session. Because every Claude session runs the script, it and its library count as agent configuration under [human approval for policy changes](#human-approval-for-policy-changes).
*   **Worktrees**: A Claude worktree session does not get a link of its own. The Desktop app reads settings, hooks and skills from the main checkout and runs the hook there, and in the CLI `${CLAUDE_PROJECT_DIR}` keeps pointing at the main checkout after entering a worktree. A worktree without its own `.claude/skills` loads the main checkout's skills. A session in a worktree therefore uses the skill definitions of the branch checked out in the main checkout, not its own branch's. To try out changed skills, start the session from a checkout of their branch that is not a Claude worktree. [Claude Code worktrees](https://code.claude.com/docs/en/worktrees#what-worktrees-share-with-the-main-checkout)
*   **Same-session pickup**: Claude Code watches skill directories during a session. Whether it notices a `.claude/skills` link created after the session started is not documented. If project skills such as `/fix-spec` are missing, run `/reload-skills` or start a new session. [Link logic](../../src/lib/claude-skills-link.ts)

## `src/scripts/prune-temp.ts`
*   **Execution**: `npm run prune:temp -- [--days=14] [--apply] [--json]`
*   **Function**: Age-based cleanup of scratch output. It looks at the top-level entries of `temp/` and `src/temp/` and lists an entry when the newest modification or creation time anywhere inside it is older than `--days`. Creation time counts so that a fresh copy with an old timestamp is kept. The default is a read-only preview that ends with the command to apply. `--apply` deletes the listed entries, after checking each one again; `--json` prints every entry with its status and reason. Harness caches, state and fixed test fixture roots are protected by name in `PROTECTED_TEMP_ENTRIES` (`src/lib/temp-retention.ts`); add a name there when code starts to keep something under `temp/`. An entry that contains a `.git` is protected too, because it is a clone or a worktree and may hold work; a bare clone has no `.git` entry and is not recognised. Links and junctions are never followed. A deletion that fails is reported, the rest continues, and the command exits non-zero.
