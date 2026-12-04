# Project history

Architecture, design, structure and harness milestones, ordered by when they landed. Coverage-only
dataset and standards additions belong in release notes. Chapter dates include the work leading
to each change. The [current backlog](../plan/README.md) tracks unfinished work. New chapters
follow [Writing project history](../README.md#writing-project-history).

| Landed | Milestone |
| --- | --- |
| August 2026 | [001 · Incremental generation](001-incremental-generation.md) |
| September 24, 2026 | [002 · Explicit mathematical payload contracts](002-explicit-payload-contracts.md) |
| September 24, 2026 | [003 · Planned label variants](003-planned-label-variants.md) |
| September 24, 2026 | [004 · Automated authoring contracts](004-automated-authoring-contracts.md) |
| September 28, 2026 | [005 · Labels grounded in the learner's task](005-observable-task-semantics.md) |
| September 28, 2026 | [006 · Independent second-stage visual review](006-independent-vqa-review.md) |
| October 6, 2026 | [007 · Explicit expression vocabulary](007-explicit-expression-vocabulary.md) |
| October 30, 2026 | [008 · Shared annotation dependencies](008-label-dependencies.md) |
| October 30, 2026 | [009 · More precise mathematical claims](009-precise-mathematical-claims.md) |
| November 5, 2026 | [010 · Canonical numeric ranges](010-canonical-numeric-ranges.md) |
| December 1, 2026 | [011 · Arithmetic requirements and formal notation](011-arithmetic-and-formal-boundaries.md) |
| December 1, 2026 | [012 · Numeric annotation consolidation](012-numeric-annotation-consolidation.md) |
| December 2, 2026 | [013 · Retaining immutable artifacts deliberately](013-immutable-store-retention.md) |
| December 3–4, 2026 · PR #8 | [014 · Safer, faster dataset generation and development checks](014-generation-safety-and-performance.md) |

## Supporting artifacts

These historical inputs and snapshots are separate from the narrative. They do not define
current policy; detailed working logs remain in Git.

- [Earlier labelling overview](artifacts/deterministic-labeling-overview.html), with superseded
  policy clearly marked. Use the [current label-policy reference](../label-policy.html) for guidance.
- [Range inventory](artifacts/canonical-range-inventory.csv) and
  [environmental-object image prompts](artifacts/environmental-object-image-prompts.json).
- [Earlier annotation findings](artifacts/ontology-v029-vqa-findings.json) and evaluator experiments:
  [Flash HIGH](artifacts/vqa-flash-high-pilot.json),
  [Flash 3.8 HIGH](artifacts/vqa-flash38-high-pilot.json),
  [Pro HIGH](artifacts/vqa-pro-high-pilot.json),
  [two-stage workflow](artifacts/vqa-two-stage-evaluation.json).
