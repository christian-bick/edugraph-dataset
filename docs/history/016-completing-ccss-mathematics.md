# Completing CCSS mathematics coverage

December 9, 2026

## Before

The released CCSS catalog covered kindergarten through Grade 8. Separate high school drafts
could assign different labels and generators to the same mathematics. Several domains, for
example, planned their own quadratic payloads, and some tasks still needed ontology terms.

## After

One CCSS catalog supports in-scope mathematics from kindergarten through high school. The
consolidated plan assigned each mathematical payload an owning generator and each learner
action and response format an owning view. The high school rollout adopted ontology v0.40.0
and shipped in dataset release `v0.40.0-01`. The release asset index verified published
evidence for every exact active target. [Implementation PR #26](https://github.com/christian-bick/edugraph-dataset/pull/26) ·
[Dataset release](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-01)

## Important decisions

Complete competency equivalences share a label set and preserve each standard association.
Partial overlaps keep the broader competency's distinct tasks. Algebra and Number and
Quantity share the complex quadratic roots task. A function task that interprets a quadratic
in context can use the same mathematics and still requires different learner evidence.

Proof labels follow the argument the learner must make. Construction tasks distinguish
the mathematical method from the tools and materials. The final review checked that each
exercise visibly supports its labels, including the named triangle criterion and the
comparison of cross-sectional areas in Cavalieri arguments.

## Follow-up

Evaluate exercise variety and whether models can infer labels from the view layout alone.
[Held-out coverage plan](../plan/held-out-coverage.md#high-school-evaluation-follow-up)

## Archived plans

The released commit preserves the consolidated plan and its 22 linked domain plans.
[Plan archive](https://github.com/christian-bick/edugraph-dataset/blob/7c736069ebee5a0e33cb6cb87bc9283919aba59c/docs/plan/ccss-highschool.md#domain-plans)
