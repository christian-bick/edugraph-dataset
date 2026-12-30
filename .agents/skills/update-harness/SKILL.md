---
name: update-harness
description: "/update-harness [{change}] - Change shared harness machinery (src/lib, src/scripts, src/validation, src/types, build or render configuration): classify the change, test it, choose identity bump or graph rebuild, and confirm the effect on every generated dataset."
---

Change shared machinery under `src/lib`, `src/scripts`, `src/validation`, `src/types`, or the build and render configuration as follows. Generator and view modules belong to `/update-generator` and `/update-view`.

1. **Classify Before Editing**:
   - Load the guide for the area you change; [Which files to load](../../../docs/README.md#which-files-to-load) routes each kind of harness task to its guides under `docs/harness/`.
   - Pick the applicable row in [After changing the harness](../../../docs/harness/harness-changes.md) and review [shared generation inputs](../../../docs/harness/dataset-identity.md#specs-and-the-union-dataset).
   - Predict the affected standards, physical draws, consumer bindings, rows, pixels and VQA judgments before editing.
   - If the row needs anything listed under IMPORTANT, stop and ask the owner first.

2. **Change and Test**:
   - Add or update `{filename}.test.ts` beside every changed `src/lib` file. Check its coverage without overwriting the shared `coverage/` report:
     `npx vitest run src/lib/<file>.test.ts --coverage --coverage.include=lib/<file>.ts --coverage.reporter=text --coverage.reportsDirectory=../temp/coverage-harness`
   - If the golden graph `src/lib/fixtures/dataset-manifest.graph.json` fails, follow its procedure in [Specs and the Union Dataset](../../../docs/harness/dataset-identity.md#specs-and-the-union-dataset): name a cause for every changed line before updating it.

3. **Static Gate**:
   - `npm run check:affected -- --base=<startCommit>`, where `<startCommit>` is `git rev-parse HEAD` before the first edit. Without `--base`, committed parts of the change are not checked.
   - Add `--rebuild-graph` when matching or capability code changed. The standards check always matches current sources.

4. **Bump or Rebuild**:
   - Start from a verified pin. [Recover a missing store](../../../docs/harness/generation.md#selecting-and-recovering-a-snapshot) before generation. A fresh checkout can use source-only checks.
   - `npm run generate:dataset -- --spec=<spec> --affected` checks the current shared plan and renders missing work immediately. Stay within the approved prediction.
   - For unchanged outputs, run `npm run generate:dataset -- --spec=<spec> --rebuild-graph` without filters once across the pool. Leave identity constants unchanged.
   - If unchanged pairs can produce different rows or pixels outside the tracked inputs, bump the identity named in the guide in the same change. A graph rebuild alone cannot discover that change. For render configuration outside the import closure, use the renderer identity suffix.

5. **Confirm the Result**, per generated standard, in this order:
   - Check the generation summary against the prediction. For unchanged outputs expect the same pin, `unchanged: true`, `rendered: 0` and `qaInputsChanged: 0`.
   - Use `npm run audit:dataset -- --spec=<spec>` to verify the complete pin offline. When authorized work requires new judgments, use `npm run validate:dataset -- --spec=<spec>` for the relevant scope and repeat the audit. Preserve byte-identical samples with current passing reviews.
   - `npm run report:churn -- --spec=<spec>`: no churn for an output-neutral change, otherwise churn only in the predicted pairs. `seed scheme change` is a regression unless the seed scheme was the agreed change.
   - `npm run report:splits -- --spec=<spec>`: no leakage, no redundancy.
   - When the change requires dataset verification, run the completion gate in [Inner loop and completion gate](../../../docs/content-authoring.md#inner-loop-and-completion-gate). It starts with `npm run test:all`, because `npm run check` runs no tests and shared code has the widest test reach. Add `npm run build` when `vite.config.js` or render configuration changed.
   - A result that differs from the prediction is a finding. Explain it before continuing.

6. **Document**:
   - Update the table row when a constant or mechanism was added, moved or retired, and the command's entry in its guide under `docs/harness/` when behaviour or flags changed. A new or renamed npm script also needs its row in the [command reference](../../../docs/commands.md). Rules belong in the reference library under `docs/`.
   - Run `npm run check:docs`. Report the row chosen, the constant bumped, pairs re-rendered and Gemini calls per standard, and the churn result.

IMPORTANT:
- **Expensive work requires the owner's go-ahead.** This includes full rendering from the draw lock, any change that rerenders all pairs, forced validation and live runs after a policy or thinking-level change that can invalidate every review.
- **Destructive operations require the owner's go-ahead.** These include applying a [retention preview](../../../docs/harness/generation.md#srcscriptsprune-storests), deleting pointers or files from shared or historical stores, and changing a schema in a way that invalidates existing stores. Preserve a tested recovery path.
- Do NOT edit generators, views or `spec.ts` files to make a harness change pass. Report the conflict instead.
