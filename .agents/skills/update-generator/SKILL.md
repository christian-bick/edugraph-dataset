---
name: update-generator
description: "/update-generator {moduleName} - Update a generator module to match its spec, create or update its spec test, adopt consuming views, and validate."
---

Update the generator module under `src/generators/[<category>/]{moduleName}` (identified by containing `spec.ts` and `generator.ts`) as follows:

1. **Review Module Integrity**:
   - Audit module structure, `spec.ts`, `generator.ts`, and their tests by invoking `/review-generator {moduleName}`.
   - Core requirements: `docs/implementation-general.md` + `docs/implementation-generator.md`.

2. **Tests & Specifications**:
   - Add/update `generator.test.ts` and `spec.test.ts` per `IMPL-G5`. Use [IMPL-G10](../../../docs/implementation-generator.md#impl-g10--test-each-domain-at-the-appropriate-scale) to decide whether boundary tests cover each changed claim or an exhaustive proof is required. Run the delta or complete gate after changing the covered sources.

3. **Label and Payload Architecture**:
   - Apply the claim-ownership and payload/projection review order in
     `docs/label-architecture.md`, then implement the generator rules from the loaded Audit
     sections (`SPEC-G3`, `SPEC-11`, `IMPL-G8`).
   - Apply `SPEC-6` when configuration or randomness changes: ontology-backed choices resolve
     labeled schema capabilities, while ontology-neutral concrete-instance variation remains in
     generator code and is captured by `problem.data` rather than an `ontologyNeutral` schema field.
   - Apply `SPEC-12` before adding or changing `inferredLabels`. When the update adds, removes,
     or narrows an annotation, re-check the affected lens under `SPEC-13`.
   - Record only the module-specific capability and payload-field decisions; reference the rule
     IDs instead of reproducing their general wording.

4. **Consuming View Alignment**:
   - If the returned problem payload contract needed modification, follow `IMPL-G6` in `docs/implementation-generator.md`: run `npm run show:matching -- --spec=<real-standard>` to find actual consuming views and inspect rejection reasons, then adopt each matched view to render the updated payload fields. Use `--raw` only for source-definition diagnosis.
   - Before editing consumers, record a compact adoption matrix with every production consumer,
     its matched target families, fields affected, required projection change, and verification
     test. A payload migration is incomplete until every matrix row is adopted or explicitly shown
     to be unaffected (`IMPL-G6`).

5. **Validation Workflow**:
   - Run the inner loop in [Inner loop and completion gate](../../../docs/content-authoring.md#inner-loop-and-completion-gate). Use [Debugging](../../../docs/content-authoring.md#debugging) to inspect a target, replay a sample or investigate churn. Only the scope is specific to this skill:
     - **Delta Gate**: `npm run check:affected -- --base=<startCommit>`, where `<startCommit>` is `git rev-parse HEAD` before the first edit. Without `--base`, committed parts of the update are not checked.
     - **Scoped Unit Tests**: `npm run test -- src/generators/[<category>/]{moduleName}/`, plus the directory of every adopted consuming view.
     - **Canonical Scoped Regeneration**: `npm run generate:dataset -- --spec=<real-standard> --generator=<moduleName> --view=<viewName> [--training-only]`
     - **VQA Validation**: `npm run validate:dataset -- --spec=<real-standard> --generator=<moduleName>`
   - The calling `/implement-spec` or `/fix-spec` runs the completion gate from that section. Run it yourself when this skill is the whole task.

IMPORTANT:
- Do NOT update code outside views and generators without user confirmation.
- Do NOT modify `spec.ts` without user confirmation.
