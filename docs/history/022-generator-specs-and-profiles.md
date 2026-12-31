# Separating generator specs from profile calculations

December 31, 2026

## Before

Finding out which exercises a generator supported could require tracing
how it enumerated operands, grouped them by label and assigned weights.
Some specs also repeated a range check or relied on the position of a
label to determine its meaning.

## After

The [fraction arithmetic spec](../../src/generators/fraction/fraction-arithmetic/spec.ts)
pairs each target condition with a named group of alternatives. For
example, a request for mixed numbers with unlike denominators selects
`unlikeMixedOperations`. The [local profiles](../../src/generators/fraction/fraction-arithmetic/profiles.ts)
define which tasks belong to that group and how to construct their
candidates. Callers still import the same schema and configuration types.

Smaller specs could often reuse an existing definition. Parity grouping
now reads the meaning of each label from the counting schema. Adding an
alias no longer risks moving an even choice into the odd group.

## Important decisions

Order and probability are part of generation behavior. In one addition
profile, `2/3 + 1/3` has twice the weight of `1/3 + 2/3`. Sampling the
two uniformly would preserve the set of exercises but change how often
each appeared. Filtering the original sequence also keeps seeded choices
stable.

Five fraction specs already described each choice with labels, a value
and a mass. They share [`weightedNumberField`](../../src/lib/weighted-profiles.ts)
to assemble the field in order. Each spec still supplies its own
restrictions. We kept other formats local where adapters would have
reintroduced the work the helper removed.

## Follow-up

The [backlog](../plan/README.md#generator-spec-diagnostics) records a
diagnostic for missing letter-equation widths. The [working record](https://github.com/christian-bick/edugraph-dataset/tree/4dcfd3f53d8b2553fdf20d97fb3f3a574f27bafd/docs/plan/spec-authoring-complexity)
preserves the design comparisons.
