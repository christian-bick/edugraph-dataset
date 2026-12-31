# Project history

Architecture, design, structure and harness milestones, ordered by when they landed. Coverage-only
dataset and standards additions belong in release notes. Chapter dates include the work leading
to each change. The [current backlog](../plan/README.md) tracks unfinished work. New chapters
follow [Writing project history](#writing-project-history).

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
| December 5, 2026 · PR #12 | [015 · Complete fraction annotations](015-complete-fraction-annotations.md) |
| December 9, 2026 · PR #26 | [016 · Completing CCSS mathematics coverage](016-completing-ccss-mathematics.md) |
| December 28, 2026 · PR #27 | [017 · Scaling the standards explorer](017-standards-explorer.md) |
| December 28, 2026 · PR #28 | [018 · A second mathematics standard in the explorer](018-multiple-standards.md) |
| December 29, 2026 · PRs #29 and #30 | [019 · Sharing exercise evidence across standards](019-shared-evidence.md) |
| December 29–30, 2026 · PRs #33–35 | [020 · Reproducible releases from shared evidence](020-reproducible-releases.md) |
| December 30–31, 2026 · PR #37 | [021 · Per-image lens supervision](021-per-image-lens-supervision.md) |
| December 31, 2026 | [022 · Separating generator specs from profile calculations](022-generator-specs-and-profiles.md) |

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
- [CCSS Content baseline](artifacts/ccss-baseline.md) used to verify the transition to multiple standards.

## Writing project history

Give each chapter one lasting change in architecture, design, structure or harness behavior. Combine related plans and routine corrections into the same account. Coverage-only additions to grades, standards, generators, views or exercises belong in release notes. For mixed work, use a content example when it explains the design decision.

Name chapters `NNN-important-chunk-of-work.md`, starting at `001`. Use Git and the implemented change to establish when the milestone landed and include its date or date range in the chapter. Keep chapter numbers consecutive and the index in the same chronological order. When adding or removing a chapter affects numbering, update filenames and links together. The index and supporting artifacts sit outside the sequence.

Use short narrative paragraphs, usually 150–300 words per chapter.

1. **Before** describes the previous state and the limitation that motivated the work.
2. **After** describes how the architecture, design, structure or harness behaved when the change landed.
3. **Important decisions** records the choices and tradeoffs that connected those states.
4. **Follow-up** links concrete unresolved work to the [current backlog](../plan/README.md), when applicable. Record accepted limitations among the decisions.
5. **Learnings** captures specific lessons that will help future work, when applicable.

Keep coverage statistics, validation runs, retry logs, sample inventories and routine implementation details in the working record. Reference commits or source files sparingly when they explain a consequential change. Describe superseded decisions in their historical context. Store useful evidence under `artifacts/` and write the chapter so it stands on its own.

Use the [/archive-plan skill](../../.agents/skills/archive-plan/SKILL.md) when converting a completed plan. Move unfinished work into the backlog before removing the plan.
