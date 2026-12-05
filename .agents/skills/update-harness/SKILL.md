---
name: update-harness
description: "/update-harness [{change}] - Change shared harness machinery (src/lib, src/scripts, src/validation, src/types, build or render configuration): classify the change, test it, choose identity bump or graph rebuild, and confirm the effect on every generated dataset."
---

Change shared machinery under `src/lib`, `src/scripts`, `src/validation`, `src/types`, or the build and render configuration as follows. Generator and view modules belong to `/update-generator` and `/update-view`.

1. **Classify Before Editing**:
   - Load the guide for the area you change; [Which files to load](../../../docs/README.md#which-files-to-load) routes each kind of harness task to its guides under `docs/harness/`.
   - Pick the row for the change in [After changing the harness](../../../docs/harness/harness-changes.md). The guard and its two limits are described under [development no-op detection](../../../docs/harness/dataset-identity.md#specs-and-the-union-dataset).
   - Write down the prediction: which generated standards (`out/dataset-<spec>/`), how many pairs re-render, whether pixels, rows or VQA judgments change.
   - If the row needs anything listed under IMPORTANT, stop and ask the owner first.

2. **Change and Test**:
   - Add or update `{filename}.test.ts` beside every changed `src/lib` file. Check its coverage without overwriting the shared `coverage/` report:
     `npx vitest run src/lib/<file>.test.ts --coverage --coverage.include=lib/<file>.ts --coverage.reporter=text --coverage.reportsDirectory=../temp/coverage-harness`
   - If the golden graph `src/lib/fixtures/dataset-manifest.graph.json` fails, follow its procedure in [Specs and the Union Dataset](../../../docs/harness/dataset-identity.md#specs-and-the-union-dataset): name a cause for every changed line before updating it.

3. **Static Gate**:
   - `npm run check:affected -- --base=<startCommit>`, where `<startCommit>` is `git rev-parse HEAD` before the first edit. Without `--base`, committed parts of the change are not checked.
   - Add `--rebuild-graph` when matching or capability code changed. Without it the standards check reuses persisted matches.

4. **Bump or Rebuild**:
   - `npm run generate:dataset -- --spec=<spec> --affected` shows the class, and only two outcomes are free. `pipeline machinery changed: <files>` stops it before Docker starts. `Development delta: clean` means the guard and the graph see nothing. Otherwise the file is a graph input and the affected pairs render at once, without a preview. Run it only when the prediction from step 1 is within what the owner approved: a file that every module imports re-renders the whole dataset.
   - **Machinery changed, unchanged pairs produce the same rows and pixels:** `npm run generate:dataset -- --spec=<spec> --rebuild-graph`, once per generated standard. No bump.
   - **Unchanged pairs can produce different rows or pixels:** the rebuild alone re-executes nothing, because no node identity changed. Bump the identity constant the table names in the same change, then run the same rebuild.
   - **Render configuration outside the import closure:** neither the guard nor the graph sees it. Use the renderer identity suffix or `--reset-graph` as the table says.
   - Never bump a constant to silence the guard. `--rebuild-graph` and `--reset-graph` are full-only; a scoped call is rejected.

5. **Confirm the Result**, per generated standard, in this order:
   - **Generation log**: `Published reconstructed graph ... no image rendering` for an output-neutral change, or `Affected execution: N exact generator/view pair(s)` with the predicted `N`.
   - `npm run validate:dataset -- --spec=<spec>`: freshness passes. Gemini is called only for images whose bytes or VQA context changed, or whose stored review no longer passes `vqaReviewIssue` (a changed thinking level or pass/fail policy); byte-identical re-renders keep their cached judgments.
   - `npm run report:churn -- --spec=<spec>`: no churn for an output-neutral change, otherwise churn only in the predicted pairs. `seed scheme change` is a regression unless the seed scheme was the agreed change.
   - `npm run report:splits -- --spec=<spec>`: no leakage, no redundancy.
   - When the change requires dataset verification, run the completion gate in [Inner loop and completion gate](../../../docs/content-authoring.md#inner-loop-and-completion-gate). It starts with `npm run test:all`, because `npm run check` runs no tests and shared code has the widest test reach. Add `npm run build` when `vite.config.js` or render configuration changed.
   - A result that differs from the prediction is a finding. Explain it before continuing.

6. **Document**:
   - Update the table row when a constant or mechanism was added, moved or retired, and the command's entry in its guide under `docs/harness/` when behaviour or flags changed. A new or renamed npm script also needs its row in the [command reference](../../../docs/commands.md). Rules belong in the reference library under `docs/`.
   - Run `npm run check:docs`. Report the row chosen, the constant bumped, pairs re-rendered and Gemini calls per standard, and the churn result.

IMPORTANT:
- **Expensive, owner's go-ahead first:** a full re-render (`--reset-graph`; `--rebuild-graph` after bumping `GENERATION_PIPELINE_VERSION`, `CANONICAL_RENDERER_ID`, or a schema or epoch constant; `--affected` after changing a graph input that every pair imports); `validate:dataset --force`; a plain `validate:dataset` after a thinking-level or pass/fail-policy change; any change that alters pixels or VQA context for every sample, since each changed image costs one or two Gemini requests.
- **Not reversible by a command, owner's go-ahead first:** `--reset-graph` (discards the comparison baseline); `prune:stores --apply`; deleting anything under `out/.dataset-store/` or a `current.json` pointer; bumping `DATASET_STORE_SCHEMA_VERSION` or `DATASET_GENERATION_BUNDLE_SCHEMA_VERSION` (existing stores become unreadable and every generation mode fails).
- Do NOT edit generators, views or `spec.ts` files to make a harness change pass. Report the conflict instead.
