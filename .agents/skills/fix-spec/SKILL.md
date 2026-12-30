---
name: fix-spec
description: "/fix-spec [{specModule}] [--generator=X] [--view=Y] - Autonomous orchestrator skill to drive an existing spec module to zero failures: collects generation, VQA and determinism failures, triages each to its owning file, fixes via /update-generator and /update-view, and verifies with scoped regeneration and churn reports."
---

Orchestrate resolving **existing failures** in a spec module (default `--spec=ccss`) until generation, rendering and Visual QA are clean.

This is the debugging half of `/implement-spec`, run standalone. It assumes the targets already match a generator and a view, and that what exists is broken rather than missing.

## Boundary (What This Skill Does Not Do)

Hand off to `/implement-spec` instead of proceeding when a failure turns out to need:
- a **new** generator or view module, or an extension of the supported ontological space (`IMPL-7` in `docs/implementation-general.md`);
- resolution of an entry in `implementationTodos`, or promotion of targets into `spec`.

**Never make a failure disappear by suppressing the match.** Do not weaken a declaration, add a convenient `rejectTargetLabels` entry, or edit a target merely so the sample stops being generated (`TSPEC-6`, `SPEC-V3`). Do not add `inferredLabels` to cover an unmatched target either (`SPEC-12`). An evidence-backed classification correction is legitimate when the ontology definition and rendered task show that the current claim is false and the replacement is the most specific directly observable claim (`SPEC-2`, `SPEC-V5`, `TSPEC-13`). Explain that evidence and obtain user confirmation before changing any view `spec.ts` or production target. A rejection remains legitimate only when it describes a truthful, stable, and complete invalid domain for the view; an exact exclusion requires the view to accept every other compatible case.

## Scope the fix to a standard and check shared consumers

Use `--spec=<specModule>` consistently to select the affected curriculum. Standards can share
physical draws in the [same pool](../../../docs/harness/generation.md#shared-evidence).
Follow the stored owner and key when diagnosing QA. A fix to a generator or view can reach
other consumers. Inspect their affected pairs, run the shared offline audit and verify their
split and churn reports. Keep existing owner cache namespaces intact.

Rebuild the derived union at `out/dataset/` with `npm run merge:dataset` only after the
affected standards are clean (Step 6). Never edit that output directly.

---

### Step-by-Step Orchestrator Workflow:

#### Step 1: Collect the Failure Set

Establish capability provenance, then gather all three failure sources before fixing anything so
related defects are batched:

0. **Capability provenance** — establish which generator/view capability satisfies every target
   claim before considering any declaration correction:
   ```bash
   npm run audit:label-architecture -- --spec=<specModule> --strict
   ```
   Use `docs/label-architecture.md` to distinguish positive capability, applicability, boundary,
   payload evidence, and final projection. A failed render does not by itself invalidate the
   declaration.

1. **Matching & generation failures** — targets that match nothing, and generators that fail or hit `rejectTargetLabels` boundaries:
   ```bash
   npm run show:matching -- --spec=<specModule>
   ```
2. **Visual QA failures** — the `## Failure TODO List` in the timestamped report path printed by `validate:dataset` under `temp/validation-reports/dataset-<spec>/`. Each run creates a new report instead of overwriting prior evidence. Every entry carries its module/view, the reason, the failing checks, the full sample identity, and a ready-to-run **Retest** command. VQA applies the central checklist and exactly one leaf checklist; the central checklist owns task identifiability and ontology-label support. Do not edit evaluator instructions or response mechanics to fix content. Validation is a real gate: failures and uncached samples exit non-zero; use `--report-only` only when intentionally collecting diagnostics without gating:
   ```bash
   npm run validate:dataset -- --spec=<specModule> [--generator=X] [--view=Y]
   ```
3. **Determinism regressions** — identities whose image changed when they should not have:
   ```bash
   npm run report:churn -- --spec=<specModule>
   ```

#### Step 2: Triage Each Failure to Its Owning File

Decide *where* the defect lives before touching code. Assigning a failure to the wrong file is the main way fixing makes things worse.

| Symptom | Owning file | Rules |
|---|---|---|
| Wrong answer, out-of-bounds value, or generated mathematics contradicts the requested label | `generator.ts` | `IMPL-G4` |
| A necessary mathematical clue or datum is absent from the payload | `generator.ts` / payload contract | `IMPL-G4`, `IMPL-G6`, `IMPL-V8` |
| Generator payload preselects a blank, unknown, prompt, hint, or requested reasoning | `generator.ts` plus consuming view adoption | `IMPL-G8`, `IMPL-G6` |
| Necessary payload evidence exists but is omitted, obscured, or mislabeled in the image | `view.tsx` | `IMPL-V3`, `IMPL-V4` |
| View makes its Ability observable but erases evidence for another matched label | `view.tsx` | `IMPL-V11` |
| Correct data renders with overlap, clipping, or `NaN`/`undefined` text | `view.tsx` | `IMPL-V3`, `IMPL-V4` |
| Answer visible in Question Mode, or layout differs between modes | `view.tsx` | `IMPL-V5` |
| The rendered task family does not elicit the declared ability | view `spec.ts` or production target | `SPEC-2`, `SPEC-V5`, `TSPEC-6`, `TSPEC-13`; confirm with user |
| Generation or `npm run audit:label-dependencies -- --spec=<specModule> --strict` reports a missing, redundant, or contradictory annotation | owning generator or view `spec.ts` | `SPEC-13`, `SPEC-12`; confirm with user |
| Checklist demands something a correct view need not show | `checklist.md` | `CHK-V6` |
| `🖼️ image changed (same seed & attempt)` in an untouched module | `view.tsx` | `IMPL-V6`, `IMPL-V7` |
| `⚠️ seed changed for same identity` | seeding logic | escalate — must never happen |
| View error card in the rendered image (`ViewValidationError`) | payload mismatch | `IMPL-G6`, `IMPL-V8` |
| Target matches no generator/view at all | out of scope | hand off to `/implement-spec` |

**A VQA failure is not proof of a classification defect.** Inspect the rendered image, ontology
definition, generator payload, view spec, and production target together, then follow the review
order in `docs/label-architecture.md`. Apply `CHK-V6` before changing a checklist. Any proposed
declaration change must state the current and proposed capability owner and observable evidence
for every affected target claim (`SPEC-1`, `TSPEC-13`).

Group the triaged failures by `(generator, view)` so one fix and one regeneration cycle covers every sample it affects.

#### Step 3: Reproduce in Isolation

Reproduce each representative failure before fixing it. Rendering requires `npm run dev` to be running.

- **Single-sample replay** — copy the `Retest` command straight from the report:
  ```bash
   npm run test:sample -- --sample="<sampleKey>" --spec=<specModule> --no-validate
  ```
- **Whole-target inspection** — matched tuples, rejection reasons, exact seeds/attempts/data, cache status, and rendered images:
  ```bash
  npm run test:target -- --target=<targetId> --spec=<specModule> --render
  ```

#### Step 4: Fix Through the Module Skills

Delegate the actual edit so the module's own review and validation workflow runs with it:
- Generator defect $\rightarrow$ `/update-generator {moduleName}`
- View or checklist defect $\rightarrow$ `/update-view {viewName}`
- Verification only $\rightarrow$ `/review-generator {moduleName}` or `/review-view {viewName}`

Add or extend a unit test covering the defect whenever it is expressible as one (`IMPL-G5`) — a math failure that unit tests could have caught should not be re-verified through the image pipeline.

#### Step 5: Re-verify Scoped

Keep the iteration loop cheap. **Batch all pixel-affecting changes before regenerating**: every regeneration plus validation cycle costs LLM calls for every changed image.

This is the inner loop in
[Inner loop and completion gate](../../../docs/content-authoring.md#inner-loop-and-completion-gate), scoped to
the `(generator, view)` group being fixed. Record `git rev-parse HEAD` before the first fix
and pass it as the base: completed fixes are committed as they land (`AGENTS.md`), and without
a base the delta gate sees only uncommitted files.

```bash
npm run check:affected -- --base=<startCommit>
npm run generate:dataset -- --spec=<specModule> --generator=<generator> --view=<view>
npm run validate:dataset -- --spec=<specModule> --generator=<generator> --view=<view>
npm run report:churn -- --spec=<specModule>
```

Confirm the fixed samples now pass **and** that churn is confined to the modules you actually touched.

#### Step 6: Completion Gate

Once the failure set is empty, run the completion gate in
[Inner loop and completion gate](../../../docs/content-authoring.md#inner-loop-and-completion-gate) across the
whole standard, in the listed order, with `--spec=<specModule>` on every command that takes a
spec. It ends by rebuilding the union; the same section states when to skip `merge:dataset`.
Do not substitute the delta gate for the full `npm run check -- --spec=<specModule>`.

#### Step 7: Report

Summarize for the user: how many failures were found per source, how they were triaged, what changed per module, any evidence-backed label corrections and their confirmation, which failures were resolved by fixing a checklist rather than code, and anything handed off to `/implement-spec`.

IMPORTANT:
- Do NOT update code outside views and generators without user confirmation.
- Do NOT modify `spec.ts` without user confirmation.
