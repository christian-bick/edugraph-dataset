# After changing the harness

Classify a change by its effect on pairs you did not edit. Plan once across all eligible
and active standards. [Recover a missing pin](generation.md#selecting-and-recovering-a-snapshot)
before running operational checks. Source-only checks remain available in a clean checkout.

For a full reconciliation run `npm run generate:dataset -- --spec=<spec> --rebuild-graph`
without filters. Each run reconstructs the [source graph](dataset-identity.md#specs-and-the-union-dataset)
and compares the current physical work with the active pin. Both full and affected commands
can begin rendering immediately. Record expected renders and review changes first and obtain
approval before an expensive run.

| Kind of change | Constant or mechanism | What to run |
| --- | --- | --- |
| Explorer, reports, checks or documentation tooling outside generation | No physical input changes. | `npm run check:affected` and the relevant tool checks. |
| Source imported by generators or views | The source graph invalidates importing pairs. A shared file can affect every pair. | Use `--affected` within the approved scope, then verify every consumer. If the pipeline also applies the change to pairs outside that closure, use the row for changed pixels or rows. |
| Pipeline machinery with unchanged outputs | Keep the current identities. | Full reconciliation. Expect the same pin and zero renders or changed QA inputs. |
| Matching or graph construction that changes matches, plans or edges | Matching runs on current sources. Reserve `MATCHING_POLICY_EPOCH` for a persisted contract change. | Full reconciliation and `npm run check:affected -- --rebuild-graph`. Inspect changed bindings separately from draws. |
| Machinery changing rows or pixels of unchanged pairs, including seeding, deduplication and annotation | Bump `GENERATION_PIPELINE_VERSION` in `src/lib/dataset-manifest.ts` for all pairs or the affected family version in the [payload identity registry](../../src/types/problem-identity.ts). | Obtain approval before a full rerender. Then reconcile the graph. A rebuild alone cannot detect an unversioned change to shared logic. |
| Renderer or capture policy | Keep `CANONICAL_RENDERER_ID` in `src/lib/render-environment.ts` consistent with the renderer image, browser and package versions. | Obtain approval before changing the ID and rebuilding every pair. Changed images need fresh judgments. |
| Render configuration outside the import closure, including Vite, fonts, browser scripts and rendering dependencies | The lockfile keys the container dependency volume. Reusing the same renderer ID preserves previously rendered pixels. | When pixels can change, obtain approval for a new renderer identity suffix and a full reconciliation. |
| VQA evaluator, response schema, model or review policy | The review key includes authored instructions, checklists and label definitions. Current policy checks still apply to existing verdicts. | Audit offline. Obtain approval for a policy change or live reevaluation. `validate:dataset --force` evaluates all selected samples. A policy or thinking-level change can also invalidate existing verdicts during ordinary validation. |
| Ontology package | The exact installed package supplies current ontology semantics. | Reconcile the graph and inspect both render dependencies and QA inputs. |
| Persisted format or planner semantics | Review `DEPENDENCY_GRAPH_SCHEMA_VERSION` and `DEPENDENCY_PLANNER_EPOCH` in `dependency-planner.ts`, `MATCHING_POLICY_EPOCH` in `matching.ts`, `GENERATION_PLAN_VERSION` in `compatibility.ts` and the schemas for shared manifests, pointers and draw locks. | Ask the owner before changing compatibility. Supply a tested recovery path for existing pins and caches. Account for each changed line of the [golden graph](dataset-identity.md#specs-and-the-union-dataset) and obtain explicit approval before editing it. |
| Explorer, release index or report formats | Use the schema versions of the affected writer and readers. | Regenerate and validate the corresponding artifacts. An index-only change preserves physical evidence. |

After a generation change, run `npm run check -- --require-evidence`. Compare the physical count,
the selected references for each consumer, the split and churn reports and the offline audit.
A consumer can have full coverage without owning a local image. Review changes to the lock
and pin through the [release procedure](generation.md#update-the-lock-after-a-change).
