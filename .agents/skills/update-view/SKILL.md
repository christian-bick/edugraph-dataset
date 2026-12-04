---
name: update-view
description: "/update-view {viewName} - Update a visual view module to match its spec, adopt producing generators, and validate."
---

Update the visual view module under `src/visuals/views/[<category>/]{viewName}` (identified by containing `spec.ts`, `checklist.md`, and `view.tsx`) as follows:

1. **Review Module Integrity**:
   - Audit module structure, `spec.ts`, `checklist.md`, and `view.tsx` by invoking `/review-view {viewName}`.
   - Core requirements: `docs/implementation-general.md` + `docs/implementation-view.md`.
   - VQA loads the central checklist plus exactly this leaf checklist. Keep the leaf heading-free and concise, with **Identity** and **Modes** criteria; do not create generator/category checklists or move central label policy into the leaf (`CHK-V6`).

2. **Task Identity and Evidence**:
   - Assess every Ability schema/config branch against one learner action, requested response,
     unknown placement, reasoning request, mode behavior, and coherent checklist (`SPEC-V2`,
     `SPEC-V6`). Record whether it is a small same-task presentation parameter or a task identity.
     When it is a task identity, plan the leaf ids, invariant capabilities, narrow payload types,
     and parent-level renderer/helper reuse before editing (`IMPL-V9`).
   - For ontology-neutral variation, apply the identity boundary in `SPEC-6` and `IMPL-V6`: a
     choice that changes what is asked belongs in resolved `ontologyNeutral` config; a choice that
     changes only presentation remains seeded view logic.
   - Use `docs/label-architecture.md` for claim ownership, applicability, and the complete-evidence
     review order. Apply the exact contracts from `SPEC-V2` through `SPEC-V8`, `SPEC-11`,
     `IMPL-V9`, and `IMPL-V11`; record only view-specific decisions and cite those rule IDs.
   - Apply `SPEC-12` before adding or changing `inferredLabels`. When the update adds, removes,
     or narrows an annotation, re-check the affected lens under `SPEC-13`.

3. **Producing Generator Alignment**:
   - If the view needs payload data it does not have, follow `IMPL-V8` in `docs/implementation-view.md`: run `npm run show:matching -- --spec=<real-standard>` to find actual producing generators and inspect rejection reasons, then adopt each matched generator to supply the required fields. Use `--raw` only for source-definition diagnosis. Never derive the missing mathematics inside the view.

4. **Validation Workflow**:
   - Run the inner loop in [Inner loop and completion gate](../../../docs/content-authoring.md#inner-loop-and-completion-gate). Use [Debugging](../../../docs/content-authoring.md#debugging) to inspect a target, replay a sample or investigate churn. Only the scope is specific to this skill:
     - **Delta Gate**: `npm run check:affected -- --base=<startCommit>`, where `<startCommit>` is `git rev-parse HEAD` before the first edit. Without `--base`, committed parts of the update are not checked.
     - **Scoped Unit Tests**: `npm run test -- src/visuals/views/[<category>/]{viewName}/`, plus the directory of every adopted producing generator. If that reports no test files, the view's tests sit beside its category: add `src/visuals/views/<category>/*.test.tsx` files that name the view.
     - **Canonical Scoped Regeneration**: `npm run generate:dataset -- --spec=<real-standard> --generator=<generator> --view=<viewName> [--training-only]`
     - **VQA Validation**: `npm run validate:dataset -- --spec=<real-standard> --view=<viewName>`
   - The calling `/implement-spec` or `/fix-spec` runs the completion gate from that section. Run it yourself when this skill is the whole task.

IMPORTANT:
- Do NOT update code outside views and generators without user confirmation.
- Do NOT modify `spec.ts` without user confirmation.
