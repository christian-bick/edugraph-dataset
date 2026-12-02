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

A later review retained the workflow on practical experience and declined a separate
accuracy benchmark. It also resolved the parity questions: a stated total and objects already
arranged in pairs support integer magnitude, but do not require accumulating a count.
The parity generator therefore retained `NumerationWithIntegers` and dropped `AdditiveCount`.

## Learnings

Agreement on a collection of previous failures can guide an evaluator choice, but it does not
establish general accuracy. Independent review needs a clear final-verdict rule and durable
records of both decisions.
