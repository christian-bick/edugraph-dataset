---
name: archive-plan
description: "/archive-plan [planPath] - Archive completed architecture, design, structure and harness changes as compact chronological history, preserving follow-ups and links."
---

Turn completed architecture, design, structure and harness work into a readable history.
Coverage-only dataset and standards additions belong in release notes, outside this workflow.
Archiving does not implement remaining tasks or publish changes.

## Read the conventions and evidence

Read [Writing project history](../../../docs/history/README.md#writing-project-history), the
[history index](../../../docs/history/README.md), the
[remaining-work index](../../../docs/plan/README.md), and the requested plan files.
If no plan is named, inspect `docs/plan/` for completed work.

Use the relevant source and Git history to distinguish completed changes from proposals,
superseded approaches, and genuinely unfinished work. Date a milestone by when the change
landed, not when its plan was written or archived. Do not invent a completion date or
treat an unchecked box as proof that work is still missing.

## Choose and write the milestone

Choose a lasting change to architecture, design, structure or harness logic. Coverage-only
additions do not qualify. For mixed work, record the enduring design decision and use content
examples only where they explain it. Related plans may become one chapter; an existing chapter
may absorb a correction. Routine fixes and documentation maintenance need no separate chapter.

Follow the format in the [history index](../../../docs/history/README.md#writing-project-history): explain the previous state, the resulting state,
and the important work and decisions connecting them. Include follow-ups and future lessons
only when they matter. Keep the account compact; leave validation logs, coverage statistics,
and routine implementation chronology in Git. Link code or commits only when essential
to understanding the change.

Use the chronological `NNN-short-milestone-name.md` sequence under `docs/history/`.
Keep numbering consecutive after additions or removals: renumber affected files and update
their references together. Keep the history index in the same order. Resolve
overlapping work by its actual sequence rather than its old plan filename.

## Preserve open work and finish the move

Keep concrete unresolved follow-ups in `docs/plan/README.md` or a linked active plan,
with a link from the milestone when useful. Preserve accepted limitations as decisions;
do not silently turn them into new tasks. If substantial planned work is still unfinished,
retain its active plan and archive only the completed milestone.

Once its enduring decisions and open work are represented, remove the completed plan.
Keep supporting artifacts only when they still serve a clear purpose; preserve detailed
logs through Git rather than copying them into the chapter. Do not discard unique,
uncommitted evidence before preserving what matters.

Update inbound paths and section anchors, documentation indexes, and any scripts that
refer to moved files. Search for old paths and check the remaining references. Run
`npm run check:docs` and `git diff --check`; check any affected artifact updater separately.
Report which milestones were added, removed or revised and which work remains. Follow the
repository policy for small automatic commits; push only when the user has requested it.
