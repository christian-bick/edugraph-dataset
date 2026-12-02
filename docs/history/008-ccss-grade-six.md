# Extending CCSS through Grade 6

October 22–23, 2026

## Before

The dataset implemented elementary CCSS content through Grade 5. Grade 6 needed new
mathematical families and learner tasks; occasional matches to earlier-grade modules could
not stand in for its complete competencies.

## After

Grade 6 became an implemented part of the CCSS collection, covering ratio and rate reasoning,
percent problems, rational numbers, expressions and equations, geometry, and statistics.
The [Grade 6 target specification](../../src/spec/ccss/grade-06.ts) now selects working
generator/view contracts rather than implementation placeholders. The work began with the
competency specification in `e703c6d5` and completed its final task in `91444c88`.

## Important decisions

The work was organized around complete competency packages. New producers represented
mathematics such as ratio relations, signed rational values, fractional prism dimensions and
numerical distributions; separate views asked learners to interpret, construct, calculate or
explain that evidence.

Statistics received more than plotting and arithmetic. Tasks distinguished statistical
questions, distribution interpretation, the meaning of summaries and choosing appropriate
center and spread measures for a study's purpose. Geometry likewise included dissections,
fractional volume and nets rather than treating familiar shape labels as sufficient coverage.
The accompanying stable ontology adoption replaced the organizational Statistics label with
specific statistical-variable or frequency-distribution claims.

## Learnings

Adding a grade means implementing the full requested learner action. Reusing an earlier
module is useful only when its mathematical contract and presentation jointly realize the
new competency.
