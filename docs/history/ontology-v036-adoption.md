# Ontology v0.36.0 adoption

Date 2026-12-01. Development is pinned to the stable 0.36.0 package. This incorporates the
previously uncommitted v0.35.0 adoption; its [intermediate verification record](ontology-v035-adoption.md)
is retained. The activation policy, dependency graph, annotation declarations and runtime
implementations are unchanged. Dataset regeneration and VQA acceptance remain separate work.

## Release and package provenance

[Ontology v0.36.0](https://github.com/christian-bick/edugraph-ontology/releases/tag/v0.36.0) is published
from release commit `48a71d51cd1765f2c1564966d75fef79e3368f5f`, following PR #94's merge
`adcb2fbf50c1077e4cd0caa844776552fe64e1e7`. The stable
[workflow](https://github.com/christian-bick/edugraph-ontology/actions/runs/46539741268) completed all
seven jobs and published all eight release assets.

Both package files pin the release's `edugraph-ts.tgz`; the installed version is `0.36.0`.
Lockfile integrity: `sha512-jDDAKkWX0kLqmYgJkb7XcxgMqrX96gs3DRSZP05ktZyzJC8xEo1zBeuUhIkGpwh9TaJV1/UCR/rZQG5x/SnJ9w==`.
Only the ontology package changed during installation.

## Adopted structure and annotation boundaries

The v0.35.0 changes remain: ArithmeticExpression is part of Arithmetic, and WritingNumbers
contains DigitNotation, IntegerNotation, NumberNameNotation, DecimalNotation and FractionNotation.
Their formal ancestry and specialization semantics are retained.

The v0.36.0 changes are:

- ArithmeticEvaluation is an organizational Area with exactly three constituent children:
  IteratedOperation, GroupingSymbol and OrderOfOperations. It is no longer eligible for labels.
- IteratedOperation uses `partOf` in place of `specializes`. It remains eligible and structurally
  within Arithmetic, but no longer supplies an ArithmeticEvaluation capability.
- GroupingSymbol and OrderOfOperations gain Arithmetic ancestry through the organizer while
  retaining ExpressionStructure and FormalMathematics ancestry. Their definitions are unchanged.
- The organizer's definition and examples cover formulation, evaluation, grouping, precedence
  and repeated operations. No identifiers, dimensions, constraints or progression edges change.

No existing direct ArithmeticEvaluation annotation needs migration: none occurs among the 1,547
targets, 4,833 source selections or 2,918 stored samples. IteratedOperation remains present in
25 source selections and 20 stored samples. No mechanical replacement or additional label is needed.

The ontology-boundary regressions check eligibility, exact constituents, structural paths and the
absence of organizer capability inheritance. They also retain the general/symbolic relatives outside
Arithmetic. Existing annotation-entry-point tests now include ArithmeticEvaluation, checking that
module declarations, inferred declarations, targets and resolved annotations reject the organizer
under SPEC-3. Runtime helpers already enforce these distinctions; no workaround was found.

## Source and audit parity

The baseline is the local v0.35.0 adoption at dataset HEAD
`134f0f2bfe9fa57846abd9d4da8995300bb4f6ba`; it includes that adoption's pending files. Fresh before
and after captures are independent of the preserved 0.34-to-0.35 comparison.

All 1,547 targets and their labels, 2,019 complete generator/view routes and 4,833 selections are
identical. Selection labels and IDs, plan hashes, variant hashes and tuple coverage records are
unchanged. There is no pending/invalid inference or conflict, and the same single source
range-coverage advisory remains.

The complete 7,751-subject audit differs only in its top-level ontology provenance and policy hash.
All evaluations, findings, summaries and stored-generation identifiers are identical. Authored graph,
activation, selector and evaluator source hashes are unchanged. Derived audit and evaluator hashes
change because they include ontology semantics:

- Audit: `20c2c5647e2e63fe1aba23862cb049d7809d85cb585acfdce1f92926d4c85d5c` →
  `c87b65ecace65494e5ad01a2ad6d2ade18c8616a1d989e0f2709ec6742f0faaa`.
- Evaluator: `a97fed72e353fc33d029cafbb5e81bd8a75012d66efc8f6c11961314df6f7179` →
  `7031c6bd5270ebdddceee0f1681c7c6f432203fc5b038ecd55ce98deda1f83b2`.

The HTML review's embedded graph and activation declarations remain unchanged; its ontology version
and source hash are refreshed. The latter is
`738bff1618f39476c653f894f4cdf71bdb19790f94773b1d9988b7af9a2aeb7e`.
The prose describes the adopted structure and remaining activation decision.

## Coverage comparison

These are candidate membership gates, not changes to production activation. Each requires at
least one valid Area. A shared formal ancestor does not disqualify an Area with an allowed
arithmetic/intuitive path. Existing obligations and algebra exclusions are held fixed.

| Gate | 0.35.0 covered | 0.36.0 covered | Excluded from the current 4,362 |
| --- | ---: | ---: | ---: |
| A: every Area within Arithmetic or IntuitiveMathematics | 3,789 | 3,840 | 522 |
| B: at least one such Area; every Area within those roots or FormalMathematics | 4,331 | 4,332 | 30 |
| Current policy: every Area within the three roots | 4,362 | 4,362 | 0 |

A gains 32 power-expression/precedence and 19 grouped-expression selections. B gains one symbolic
subexpression interpretation through GroupingSymbol's arithmetic ancestry. This is a material
boundary example: an arithmetic path for a shared syntax Area need not make the entire task numerical.
Its existing algebra range/sign/zero exclusions remain in force.

A's remaining 522 exclusions include 453 Equation selections and 69 other selections, including
numeric expression-part tasks with Operand, Factor or Term. B's 30 exclusions comprise 18 inequality,
six sign-notation, four symbolic-expression and two variable selections. The
[domain review](../plan/activation-domain-review.md) compares representative examples and records
the remaining decision. Neither candidate gate nor optional-lens enforcement is implemented.

## Verification

- Full `npx vitest run --coverage --maxWorkers=6`: 10,137 tests across 1,082 files pass.
- All generators meet their configured coverage thresholds. Aggregate coverage is 98.85%
  statements, 97.27% branches, 100% functions and 99.4% lines.
- `npm run check` passes all seven repository gates, including types, label eligibility,
  module/target contracts, documentation, stored split integrity and annotation dependencies.
- `npm run check:label-dependency-review` passes. Comparison against HEAD confirms the embedded
  JSON changes only ontology version and source hash. Graph and activation declarations are identical.
- The focused ontology suite passes 73 tests. `git diff --check` passes.

The full-suite log is `temp/ontology-v036-adoption/test-coverage.log`; repository gates are in
`check.log`, and generator thresholds in `generator-coverage.log`. Documentation retains the two
existing historical remote-link warnings. The dependency gate retains its historical report-only
range findings; these are not new omissions caused by this adoption.

Ignored evidence lives in `temp/activation-policy-v0.36-review/`: separate before/after audits,
source snapshots and provenance, `comparison.json` and `audit-parity.json`. Validation logs live
in `temp/ontology-v036-adoption/`. Existing v0.35 evidence is preserved.

No target, generator, view, stored dataset image or VQA record was rewritten. The historical stored
snapshot demonstrates audit parity, not regenerated acceptance under 0.36.0. Classifier vocabulary
adoption is a separate task; historical model predictions retain their original ontology context.
