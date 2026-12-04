# Safer, faster dataset generation and development checks

December 3–4, 2026 · [PR #8](https://github.com/christian-bick/edugraph-dataset/pull/8)

## Before

The dependency graph already supported incremental generation. Its clean-run shortcut could
miss changes to the generation machinery, while edits to type declarations could force images
to be rendered again. Scoped generation could leave rows behind for a pair that no longer
matched. Local checks repeated catalog work, and rendering opened new browser contexts for each
module and split batch.

## After

Development runs verify a machinery baseline before trusting a cached graph. A change to
problem-type membership rematches the views it affects. Matching and rendering omit runtime-inert
type dependencies. Development observations watch omitted runtime imports for new code. A golden
fixture pins the complete graph. Scope and freshness checks catch removed pairs, orphan rows and
matched pairs with zero rows.

The unit loop uses selective isolation, and repository checks share catalog work. The renderer
keeps one pool across preflight, modules and splits. Work counters record navigations and capture
costs alongside the dataset store's reuse counts.

## Important decisions

The CLI validates forwarded flags before starting work. A machinery change requires explicit
graph reconstruction. Ambiguous Git history falls back to normal planning. Schema 10 stores the
compact graph manifest and a digest-bound execution log together. Retention uses the verified
manifest to establish shard reachability and reports damaged diagnostic logs separately. The
previous generation format remains readable.

## Follow-up

After review, one canonical CCSS regeneration will publish the new baseline across both splits.
The rollout includes verifying pixel identity for unchanged samples, shard reuse and VQA cache churn.
[Half-time review rollout](../plan/half-time-review/README.md#rollout-and-remaining-work)
