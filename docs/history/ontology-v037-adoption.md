# Ontology v0.37.0 adoption and formal-companion activation

Completed source checkpoint, 2026-12-01: stable v0.37.0 and the arithmetic/intuitive coverage
requirement with formal companions were adopted. The subsequent optional-lens consolidation,
canonical acceptance and release recovery are also [complete](numeric-annotation-consolidation.md#acceptance-and-release).

## Release and package provenance

[Ontology v0.37.0](https://github.com/christian-bick/edugraph-ontology/releases/tag/v0.37.0) is published
from commit `e15b8c8d3435d22f3aad80150220b89649b830b6`, merged through
[PR #95](https://github.com/christian-bick/edugraph-ontology/pull/95). The
[stable workflow](https://github.com/christian-bick/edugraph-ontology/actions/runs/46549019318) passes
all seven jobs and publishes all eight expected assets. v0.37.0 was marked Latest; the v0.36.0 tag and all
eight historical assets remain available. No published version was deleted or retargeted.

Both package files pin `releases/download/v0.37.0/edugraph-ts.tgz`; the installed version is 0.37.0.
Lockfile integrity: `sha512-muqGt4LABEPQZ7mLuvbxmXL+RiXaURd6FW95J6Owx0ndRZEKymu3QkJ+FpJpQv4KU6cS3RgZJK/VV+uotoyKNg==`.
Installation changes only the ontology package. The authoritative local versioned Docker build
also passed before publication, including ontology/docs validation, both clients and packaged consumers.

## Restored ontology and retained placements

All four authored Turtle sources match v0.35.0. GroupingSymbol and OrderOfOperations no longer
have the ArithmeticEvaluation parent added in v0.36.0. IteratedOperation again specializes
ArithmeticEvaluation, whose previous definition and direct-label eligibility are restored.
The broader capability can therefore be satisfied by IteratedOperation again; no annotation is
added automatically. Grouping, precedence, Operand, Factor and Term retain their formal placement.

The v0.35.0 changes remain: ArithmeticExpression belongs to Arithmetic, and WritingNumbers
contains DigitNotation, IntegerNotation, NumberNameNotation, DecimalNotation and FractionNotation.
Their formal ancestry is preserved. No additional Operand/Factor/Term parent links are adopted;
the [reviewed proposal](content-corrections.md#ontology-adoption) is marked declined.

Boundary regressions verify restored eligibility at module, inferred, target and resolved-annotation
entry points, restored specialization substitution, formal syntax placement and retained writing/
arithmetic-expression boundaries. This supersedes the current ontology assertions in the
[v0.36 adoption record](ontology-v036-adoption.md); that record remains historical evidence.

## Accepted activation rule

The complete resolved Area conjunction must satisfy both conditions:

- `anyAreasWithin`: at least one Area structurally within Arithmetic or IntuitiveMathematics.
- `allAreasWithin`: every Area structurally within Arithmetic, IntuitiveMathematics or FormalMathematics.

Shared formal ancestry does not disqualify an Area with an arithmetic/intuitive path. Numeric Scope
labels cannot supply the required Area. Legacy compiled caller contracts that omit `anyAreasWithin`
retain their previous all-Area behavior. The compiler validates nonempty, known Area roots; the
normalized witness-root set enters the policy identity and evaluator epoch advances from 7 to 8.

| Area conjunction | New coverage |
| --- | --- |
| Addition + Equation | Required |
| ArithmeticExpression + GroupingSymbol + OrderOfOperations | Required |
| ArithmeticExpression + Operand, Factor or Term | Required |
| Equation or Inequality alone | Outside mandatory coverage |
| AlgebraicExpression + GroupingSymbol + Operand | Outside mandatory coverage |
| AlgebraicExpression + Addition, Multiplication or Division | Required by the outer gate; existing algebra exclusions still apply |
| Addition + an Area outside all three allowed roots | Outside mandatory coverage |

This checkpoint preserved the then-current algebra prohibitions and advisory range/selection
settings. The later [shared consolidation](numeric-annotation-consolidation.md#shared-annotation-logic)
replaced those prohibitions with coverage exemptions and applied supplied-claim checks across
domains. It is complete; the older policy here is historical evidence.

The HTML review includes the new witness condition in both embedded policy data and its visible
activation summary. Its refreshed source hash is `026c2d899d8bac62a122dff8931216e3d6a45d7041e36e853f40f969a258919d`.

## Source and audit comparison

Fresh captures preserve all 1,547 targets, 2,019 complete generator/view routes and 4,833 source
selections. Target and annotation labels, selection IDs, plan hashes, variant hashes, coverage
records and stored identities are unchanged. No pending or invalid inference or annotation conflict
is introduced; the same single source range advisory remains.

| Ontology and gate | Source selections eligible | Historical stored samples eligible |
| --- | ---: | ---: |
| Original v0.36.0, all-three-roots gate | 4,362 | 1,994 |
| v0.36.0, new formal-companion gate | 4,332 | 1,954 |
| v0.37.0, new formal-companion gate | 4,331 | 1,952 |

A v0.37.0 counterfactual retaining the old all-three-roots gate reproduces every original evaluation,
finding and summary: only provenance and policy hash differ. Applying the accepted gate then moves
exactly 31 source selections and 42 stored samples outside completeness scope. Every retained
eligible evaluation is unchanged. The source exclusions are 18 inequality, six sign-notation,
five symbolic-expression and two variable selections.

Holding the new gate fixed, v0.36.0 → v0.37.0 changes only one source selection and two stored samples:
AlgebraicExpression + GroupingSymbol + Operand loses its arithmetic anchor. This separates the
ontology rollback from the activation change. It does not imply repaired or removed annotations.

Final audit hash: `f47e85b755d6df3ddcce89dfc00c0e56d22d13227558e7981fc62f37c313c298`.
Exact decomposition is retained in `temp/activation-policy-v0.37-review/decomposition.json`; matching
and identity comparisons are in `comparison.json`.

## Verification

The complete suite passes all 10,153 tests across 1,082 files against the installed v0.37.0
package. The configured coverage summary reports 98.85% statements, 97.27% branches,
100% functions and 99.4% lines; all generator coverage thresholds pass. The focused
ontology/annotation-contract suites also pass 98 tests. The symbolic-expression regression
explicitly distinguishes the three eligible operation contexts from four purely formal contexts,
while preserving integer annotation and generated-literal assertions and checking existing
range/sign/zero prohibitions in all seven contexts.

All seven `npm run check` gates pass, including TypeScript, generator/view contracts, label usage,
documentation, standards, split integrity and strict annotation dependencies. The final strict
audit covers 4,833 selections and 2,918 historical samples, checks 1,952 eligible stored samples,
and reports zero strict failures, conflicts or incomplete tuples. Existing advisory findings remain
report-only. Documentation validation retains its two pre-existing external-reference warnings;
there are no documentation errors.

Logs: `temp/ontology-v037-adoption/test-coverage-verified.log`,
`temp/ontology-v037-adoption/generator-coverage-verified.log` and
`temp/ontology-v037-adoption/check-verified.log`. The embedded HTML policy data freshness check
and final whitespace validation also pass.

Ignored evidence lives in `temp/activation-policy-v0.37-review/` and `temp/ontology-v037-adoption/`.
The former preserves separate before/after audits and an all-three-roots counterfactual so ontology
and policy effects can be distinguished. Earlier v0.35/v0.36 evidence is preserved.

No target, generator or view implementation is changed. Stored images and VQA records have not
been regenerated; historical stored audit results do not establish new artifact acceptance.
