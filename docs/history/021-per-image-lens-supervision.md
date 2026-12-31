# Per-image lens supervision

December 30–31, 2026 · [PR #37](https://github.com/christian-bick/edugraph-dataset/pull/37)

## Before

The classifier scored a label family only when the annotation contained a
member. [Issue #31](https://github.com/christian-bick/edugraph-dataset/issues/31)
exposed the ambiguity. A predicted one-digit divisor went unchecked on both
`1 + 2` and `16 ÷ 4`. The first prediction was wrong. The second was correct,
but the annotation lacked the divisor width.

## After

One evaluator now checks required annotations and determines which families
to score for each question and solution. All fourteen lenses start active
when at least one resolved Area belongs to Arithmetic or Intuitive Mathematics
and any remaining Areas belong to those branches or Formal Mathematics.
Explicit exemptions can leave an absent family unscored. Supplied families
stay active everywhere.

An active lens with no members rejects every prediction in that family.
The addition therefore rejects the divisor. The repaired division requires
it. The [release files](../harness/release.md#per-image-lens-supervision)
pair the schema 2 catalog with active lens IDs keyed by split and file name.
Public image metadata and earlier releases retain their original formats.

## Important decisions

Shared rules use Areas, annotations and ontology relationships to require
families. Generators and views supply the exact members. Checking the
recorded selections catches lost claims even if the triggering annotation
also disappears. Activation needs neither module IDs nor negative labels.

Dividend and divisor types became separate lenses. Each integer role
requires its own width. In a comparison story, changing the unknown can
turn `20 ÷ 2` into `20 ÷ 10`. The generator now chooses the unknown
consistently with the selected widths. The view renders that choice.

## Follow-up

The [backlog](../plan/README.md#per-image-lens-supervision) keeps the
deferred reviews and sampling question separate from the
[classifier contract](../../README.md#label-lenses-for-classifiers).
The [working record](https://github.com/christian-bick/edugraph-dataset/tree/66ec20a69eee46505347dce8d97fb70ddc86ffc2/docs/plan)
preserves the original audit, reference-frame and operand-width inventories,
and release rehearsal.
