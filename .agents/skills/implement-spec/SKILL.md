---
name: implement-spec
description: "/implement-spec [{specModule}] - Autonomous orchestrator skill to work through implementationTodos step-by-step, delegating to /update-generator and /update-view, debugging failing samples, and verifying with VQA cache and churn reports."
---

Orchestrate implementing the target gaps in `implementationTodos` for a spec module (default `--spec=ccss`) to achieve 100% error-free problem generation and rendering.

---

### Autonomy, Stop, and Continuation Contract

Work through reviewed implementation definitions one-by-one. Proceed autonomously through
reversible implementation choices, tests, canonical scoped generation, approved target VQA,
commits, and transition to the next todo.

Stop and request user direction when:

- the implementation requires a new or changed ontology entity, relation, constraint, or definition;
- the standard or authored implementation definition is genuinely semantically ambiguous;
- the required change falls outside the current implementation todo;
- repository drift invalidates the reviewed ownership or `reuse`/`expand`/`new` strategy;
- validation evidence suggests changing a production target, module declaration, or VQA contract
  rather than fixing the planned implementation.

Do not stop for ordinary module structure, payload naming, test design, bounded rendering
choices, or other reversible decisions already governed by the repository references. When a
todo completes smoothly, create its commits, record their hashes and any autonomous decisions,
compact the working context, and continue directly to the next definition.

### Step-by-Step Orchestrator Workflow:

#### Step 1: Inspect `implementationTodos`
- Run the pre-approved npm script to list all pending implementation gaps:
  ```bash
  npm run show:imp-todos -- --spec=<specModule>
  ```
- Treat each referenced implementation definition as the stable package. Work through
  definitions in review order and preserve their authored module strategies. Do not regroup
  targets or replace ownership decisions without evidence and user approval.
- Load the approved plan's label-ownership table and preserve that trace through implementation.
  For every target claim, retain the reviewed generator/view capability owner and expected
  observable artifact evidence (`SPEC-1`, `TSPEC-13`). If implementation requires moving a claim
  to another role, stop under the repository-drift contract rather than silently rewriting it.

#### Step 2: Execute the Reviewed Module Strategies
For each implementation definition, use its generator and view roles directly: `reuse` needs
no module change, `expand` updates the named existing module, and `new` creates the named
module. Verify the plan still satisfies `IMPL-7` in `docs/implementation-general.md`; if the
repository has changed enough to invalidate it, stop and request approval before changing the
authored implementation definition.

Before generator and view work diverges, establish and typecheck any new or materially changed
shared problem type, discriminant, invariants, and `ViewTypeMap` entry (`IMPL-8`). Only then
may the two role implementations proceed independently.

Apply the approved ownership trace through `docs/label-architecture.md` and the normative Audit
sections (`IMPL-G8`, `SPEC-V6` through `SPEC-V8`, `IMPL-V9`, `IMPL-V11`). Check any
`inferredLabels` declaration against `SPEC-12` and the annotations of every new or expanded
module against `SPEC-13`. Record only decisions
specific to this implementation package rather than copying the general contracts into its notes.

Before promotion, compare the implemented pair with the ownership trace and confirm that canonical
VQA evidence exists for every claim, not only the leaf Ability (`TSPEC-13`, `CHK-V6`).

#### Step 3: Delegate Module-Level Tasks & Reviews
Delegate component updates and audits to specialized skills:
- For generator work $\rightarrow$ Invoke `/update-generator {moduleName}`
- For view work $\rightarrow$ Invoke `/update-view {viewName}`
- For module review $\rightarrow$ Invoke `/review-generator {moduleName}` or `/review-view {viewName}`

#### Step 4: Targeted Debugging & Error Resolution
Use the [debugging workflow](../../../docs/content-authoring.md#debugging) to inspect a target or sample.
- **Target Matching & Output Inspection**:
  ```bash
  npm run test:target -- --target=<targetId> --spec=<specModule> --render
  ```
- **Single-Sample Replay & VQA Debugging**:
  ```bash
  npm run test:sample -- --sample="<sampleKey>" --spec=<specModule> --no-validate
  ```

Add `--raw` to `test:target` only when inspecting source definitions before production
overlap deduplication.

#### Step 5: Canonical Scoped Iteration Loop
Keep iteration scoped during active development; every dataset render is canonical and starts
its own isolated renderer in Docker. The shared procedure is the inner loop in
[Inner loop and completion gate](../../../docs/content-authoring.md#inner-loop-and-completion-gate); this step
adds only the scope:
- Record `git rev-parse HEAD` when a todo starts. Run the **delta gate** against that commit,
  because this skill and its delegated skills commit as they go and the gate otherwise sees
  only uncommitted files:
  ```bash
  npm run check:affected -- --base=<todoStartCommit>
  ```
- Rerun only the touched modules' unit tests while editing:
  ```bash
  npm run test -- src/generators/[<category>/]<generator>/ src/visuals/views/[<category>/]<view>/
  ```
- Run **scoped dataset generation**:
  ```bash
  npm run generate:dataset -- --spec=<specModule> --generator=<generator> --view=<view> [--training-only]
  ```
- At a VQA checkpoint, run **scoped VQA validation** against that canonical output:
  ```bash
  npm run validate:dataset -- --spec=<specModule> --generator=<generator> --view=<view>
  ```
  The command fails on any failing or uncached sample and prints the path of a new timestamped
  report under `temp/validation-reports/dataset-<specModule>/`.
- Run **cache churn report**:
  ```bash
  npm run report:churn -- --spec=<specModule>
  ```
  *(Verify zero unexpected image churn in unrelated modules).*
- Once clean and verified, **promote completed targets from `implementationTodos` to `spec`** in `src/spec/<spec>/`, per the export contract in `docs/target-spec.md` (`TSPEC-1`, `TSPEC-7`).

#### Step 6: Commit the Completed Todo and Continue

After scoped tests, canonical generation, real-standard VQA, churn review, and target promotion
all pass:

1. Inspect the diff and create an **implementation commit** containing the source, target,
   test, checklist, or documentation changes for this todo. Exclude
   `cache/vqa-validation/**`.
2. If VQA records changed, inspect them and create a separate **VQA cache commit** containing
   only the intended cache files. Never mix cache records into the implementation commit.
3. Record both commit hashes, the completed todo id, verification totals, and autonomous
   decisions in the working handoff/plan.
4. Compact context and continue to the next reviewed implementation definition without asking
   for confirmation when no stop condition applies.

#### Step 7: Final Full Dataset Validation Gate (Completion Gate)
Once ALL `implementationTodos` in the spec module are resolved and promoted to `spec`, run the
completion gate in
[Inner loop and completion gate](../../../docs/content-authoring.md#inner-loop-and-completion-gate) across the
entire spec. Run its commands in the listed order and do not substitute the delta gate for
the full `npm run check -- --spec=<specModule>`.

Every spec owns its dataset folder, so pass `--spec=<specModule>` to every gate command that
takes a spec. The gate ends with `merge:dataset`, which rebuilds the union dataset at
`out/dataset/` from every non-isolated standard; the same section states when to skip it
(`TSPEC-10` in `docs/target-spec.md`).
