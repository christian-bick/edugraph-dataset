# Explicit mathematical payload contracts

2026-09-10–24

## Before

Some generators returned broad unions of mathematical families while individual views handled
only one member. Target-label requirements sometimes acted as informal payload selectors.
Matching could admit a union producer merely because a view declared a requirement, without
establishing that the view supported every possible output.

## After

Generators declared precise mathematical outputs, and views declared the complete families
they could consume. Matching rejected unknown mappings and producer unions containing an
unsupported member. Capabilities still determined which learner tasks a compatible pair could
realize.

## Important decisions

The migration separated recurrence patterns from operation tables, shape definitions from
construction constraints, and proper-fraction equivalence from whole-number and tenths
equivalence. Later producer splits applied the same principle to counting offsets, measurement,
arithmetic strategies, word problems and place-value bundles. Strict matching landed in
`c30c1719`; the broader producer adoption followed in `7be53701`.

Splits followed mathematical contracts rather than one generator per label. Stable families
kept useful parameterization, and consumers that supported every member retained explicit
unions. Shared construction helpers and renderers avoided duplication.

Learner intent remained a separate concern: equation writing required formalization even after
its producer guaranteed equation data. Neither target participation nor type compatibility
alone established the other. Matching continued to use declarations, never generated payloads
or trial samples.

## Follow-up

A declaration-derived regression experiment remains in the
[maintenance backlog](../plan/README.md#deferred-design-and-maintenance).

## Learnings

A successful example cannot establish that a renderer supports an entire declared family.
Precise types resolve family selection; dependencies within a family need their own contract.
