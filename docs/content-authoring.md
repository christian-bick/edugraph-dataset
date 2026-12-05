# Content authoring

A competency target describes the mathematical work a learner should do. Follow a target from the standard to a matched generator and view, then verify the evidence in the generated question and solution. For a first checkout, follow the [project setup](../README.md#first-steps).

## Define the target and inspect its matches

1. Start from the standard's leaf text. Describe the learner action and what a classifier could see in the exercise to justify each label (`TSPEC-13`). Record a gap in the appropriate TODO or beyond-scope export when the ontology, implementation, or dataset medium cannot support the competency. For a new standard or grade, capture the matching baseline and review the plan before editing targets. [Target rules](target-spec.md) · [Plan template](target-spec-plan-template.md) · [Two-pass workflow](../.agents/skills/create-spec-from-standard/SKILL.md)
2. Build the approved active permutations with `DatasetPermutationBuilder` in `src/spec/<module>/`. Run `npm run show:matching -- --spec=<module>`. Check that the intended generator/view pair appears **and that every additional pair actually realizes the competency**. Production matching deduplicates overlapping permutations. Use `--raw` when tracing their source definitions. For planned target edits, review the matching diff and distinctness report. [Target and matching tools](harness/targets-matching.md)
3. If all matches are genuine and the intended pair already supports the target, proceed to verification. For a missing or spurious match, trace the claim to its owner. The generator supplies the mathematical payload. The view determines the presentation and learner action. Extend an existing module when its task family and payload remain coherent, or add a new module for the missing role (`IMPL-6`, `IMPL-7`, `SPEC-V6`). [Label ownership and review order](label-architecture.md) · [Module structure](implementation-general.md)

## Implement a capability

Generators live in `src/generators/<category>/<generator>/` and views in `src/visuals/views/<category>/<view>/`. In the owning module's `spec.ts`, declare the capability and any conditions under which it applies. Check the shared spec rules and the role-specific Audit before implementing. [Shared spec rules](spec-general.md) · [Generator specs](spec-generator.md) · [View specs](spec-view.md)

Implement the mathematical draw in `generator.ts` and the observable task in `view.tsx`. When the payload contract changes, adopt it across affected producers and consumers (`IMPL-G6`, `IMPL-V8`). Review the view's visual checklist against the rendered question and solution. Derive visual randomness from `payload.seed` and keep pixels independent of timing (`IMPL-V6`, `IMPL-V7`). [Generator implementation](implementation-generator.md) · [View implementation](implementation-view.md) · [View checklist](checklist-view.md)

## Tests

Write `generator.test.ts` beside the generator (`IMPL-G5`). Run `npm run test` for unit tests. Use `*.it.test.{ts,tsx}` and `npm run test:integration` for real-standard, catalog-loading and end-to-end tests. Use `*.proof.test.{ts,tsx}` and `npm run test:proof` for proofs that establish a property over a whole catalog or enumerated input space. Related checks select tests from all three tiers. CI and tagged releases run them together through `npm run test:all`. The generator coverage gate runs with `npm run test:coverage`. [Generator test requirements](implementation-generator.md)

For a migration that needs temporary equivalence evidence, identify the migration commit in the retention proof. Once the first dataset release containing that commit has shipped, delete the comparison with the superseded implementation and its oracle. Keep tests for current mathematical invariants, sampling weights, supported legacy data and replay contracts. Use the first release containing the migration on its ancestry, including any follow-up still under test.

Unit tests share modules within a worker. The setup resets the random seed to 42 at the start of each file, and tests within that file consume a continuing stream. Keep module-mocking calls explicit so Vitest can discover and isolate those files. Restore spies and stubbed globals in cleanup hooks. To investigate a file-order failure, run `npm run test -- --sequence.shuffle.files --sequence.seed=42`. The integration, proof and complete suites isolate each file. [Vitest configuration](../vite.config.js)

## Inner loop and completion gate

**While editing a module or target**, record `git rev-parse HEAD` before the first edit. Use that commit as the baseline even when you commit work along the way.

1. Run `npm run check:affected -- --base=<start-commit>` after each change. It reports which files triggered each check and selects related unit, integration and proof tests. Add `--plan-only` to preview. Omitting `--base` considers only uncommitted and untracked changes. [Affected checks](harness/checks.md#srcscriptscheck-affectedts)
2. For a quick rerun, pass the generator or view path to `npm run test -- <path>`. Some views keep their tests in the category directory. Include the relevant category-level test file when the leaf filter misses it.
3. Batch edits that change pixels. Generate and validate the affected scope against a real standard, then compare the VQA cache with the baseline.

   ```bash
   npm run generate:dataset -- --spec=<module> --generator=<generator> --view=<view>
   npm run validate:dataset -- --spec=<module> --generator=<generator> --view=<view>
   npm run report:churn -- --spec=<module> --ref=<start-commit>
   ```

   Canonical generation uses Docker. With an existing full baseline, use `--affected` on **generation** when the change reaches multiple pairs. An explicit scope must include every affected pair. Run validation across the resulting scope, omitting the filters to cover the full standard when needed. Live VQA requires `GEMINI_API_KEY` for fresh judgments. A checklist-only edit changes VQA context and can reuse the images. A leaf checklist affects its view, and the central checklist affects every view. [Generation](harness/generation.md) · [Validation](harness/validation.md)

**At completion**, run the full sequence for the affected standard. If cache changes have already been committed, use `--ref=<start-commit>` with the churn report.

```bash
npm run test:all
npm run generate:dataset -- --spec=<module>
npm run validate:dataset -- --spec=<module>
npm run audit:dataset -- --spec=<module>
npm run report:churn -- --spec=<module>
npm run report:splits -- --spec=<module>
npm run check -- --spec=<module>
npm run merge:dataset
```

Skip the union merge for a spec declaring `isolated = true` (`TSPEC-10`). Canonical generation must realize every matched task, live VQA must support the full label set on each image, and the offline audit must find passing cache records. Check the churn and split reports even when the images look correct. For changes to shared pipeline code or the renderer, determine the impact and verification scope from the [harness change guide](harness/harness-changes.md).

On pushes to `main`, CI builds the explorer, runs the complete test suite and the CCSS repository checks, then rebuilds and validates the preview coverage snapshot. [Validate Main workflow](../.github/workflows/validate.yml)

## Debugging

| Symptom | What to inspect |
| --- | --- |
| An expected match is missing, or an unexpected pair appears | Run `npm run test:target -- --target=<target-id> --spec=<module>`. Inspect the matched pairs, rejected labels, sample keys, seeds and cache status. For native previews in `out/target-test/`, start `npm run dev` and add `--render`. [Target inspection](harness/targets-matching.md#srcscriptstest-targetts) |
| An image fails VQA | Use the sample key from the validation report. With `npm run dev` running, replay it with `npm run test:sample -- --sample="<sample-key>" --spec=<module> --no-validate`. Inspect the payload, image and hash comparison. After a fix, use canonical generation and validation to update the cache. [Sample replay](harness/validation.md#srcscriptstest-samplets) |
| Unrelated image hashes change | Compare the churn report with the baseline commit. Look for a render change, retry-attempt shift or seed-scheme change for the same sample key. Unexplained churn in unrelated samples indicates a determinism regression. [Cache churn](harness/validation.md#srcscriptsreport-cache-churnts) |
| A split check fails | Inspect cross-split leakage and within-split redundancy. A coverage warning can occur when a view has too few distinct tasks to yield a validation sample. [Split integrity](harness/validation.md#srcscriptsreport-splitsts) |

## Release verification

Once the content is accepted, follow the release preflight on the clean candidate revision. It audits the committed VQA cache, merges the dataset, and checks the asset index and `label-lenses.json` for the candidate tag. Each exact active target permutation must have released sample evidence, and the label catalog must match the source, ontology and dataset revision. The release workflow repeats these checks before publication. [Release preflight](../.agents/skills/release-dataset/SKILL.md#3-run-the-local-release-preflight) · [Release and CI workflows](harness/release.md)
