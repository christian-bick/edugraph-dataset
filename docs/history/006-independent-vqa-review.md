# Independent second-stage visual review

September 28, 2026

## Before

Visual quality assessment used a single model judgment. Disputed failures mixed genuine
content defects with evaluator disagreements, and trying a different evaluator offered no
defined production path for retaining both judgments.

## After

The production workflow adopted Flash 3.8 with LOW thinking and one independent HIGH review
after a semantic failure. The second reviewer receives the same image and request, without
the first verdict. Its complete judgment becomes final, while both stages retain their provenance.
Commit `675ffc62` introduced the workflow.

## Important decisions

The model choice followed isolated comparisons on previously failed examples, with identical
inputs and no experimental responses copied into production records. LOW results are saved
before HIGH so interrupted reviews can resume. Completed failures remain available for an
explicit retry; request or response errors are kept separate from semantic rejection.
The existing treatment of uncertain labels was retained rather than silently tightening the
definition of a passing sample.

## Follow-up

A human-reviewed benchmark containing valid and defective controls is still needed to measure
accuracy and false acceptance. The unresolved parity-annotation questions also remain in the
[current backlog](../plan/README.md).

## Learnings

Agreement on a collection of previous failures can guide an evaluator choice, but it does not
establish general accuracy. Independent review needs a clear final-verdict rule and durable
records of both decisions.
