# Explicit expression vocabulary and safe ontology migration

October 6, 2026

## Before

Elementary expression tasks used broad numerical-expression and grouped-expression labels.
The generation planner also assumed that labels on existing dataset rows still existed in
the newly installed ontology, so an ontology retirement could prevent those rows from being
replaced.

## After

The algebra ontology adoption distinguished arithmetic expressions from algebraic expressions
and represented grouping and operator precedence as separate claims. Existing Grade 5 tasks
kept their mathematical meaning while adopting the new vocabulary. The planner learned to
handle retired labels through normal dependency-driven regeneration. These changes landed
together in `351ba6fa`.

## Important decisions

The ontology's new algebra and analysis vocabulary did not automatically become elementary
curriculum coverage. Every new claim still required task evidence. Grouping tasks retained
both grouping-symbol and order-of-operations claims, and composite-volume prompts explicitly
asked learners to write the equations they were meant to demonstrate.

For stored rows with removed labels, the planner retained historical image and shard records,
recorded the missing dependency and withheld a current evaluation identity until replacement.
It neither relabeled old metadata in place nor invented definitions for retired concepts.

## Learnings

Ontology evolution changes more than names. It can change eligibility, matching ancestry and
the meaning of existing tasks; a migration must preserve those distinctions while allowing
obsolete artifacts to be replaced.
