# Ontology v0.35.0 adoption

Historical checkpoint, 2026-12-01: v0.35.0 source adoption preserved the then-current three-root
policy and annotations. Subsequent v0.37.0 integration, revised activation, canonical acceptance
and VQA are complete in the [consolidation history](numeric-annotation-consolidation.md#acceptance-and-release).

## Release and package provenance

[Ontology v0.35.0](https://github.com/christian-bick/edugraph-ontology/releases/tag/v0.35.0) is published
from release commit `e2694ea30676fc531b14ee8eac98fa0bb2c07a1e`, after the reviewed PR #93 merge
`063f1b73550828ee4b92ffd3aa0481830e4c7d23`. The release
[workflow](https://github.com/christian-bick/edugraph-ontology/actions/runs/46535464891) passes all
seven jobs, including the Linux/Windows Python matrix, and publishes all eight stable assets.

Both package files pin the release's `edugraph-ts.tgz`; the installed version is `0.35.0`.
The lockfile integrity is
`sha512-D5fRQd3pdopnBl4bCvS6wny18w6S+Uhmxed5mLvyCTNUtPNdLmUQe+GOwUnkO/T+ecECKdrS6eSCw48612x8lw==`.
Only the ontology package changed during installation.

## Adopted structure

- ArithmeticExpression is now part of Arithmetic and retains its MathematicalExpression
  specialization and FormalMathematics ancestry.
- DecimalNotation and FractionNotation are now part of WritingNumbers, alongside DigitNotation,
  IntegerNotation and NumberNameNotation. All five retain NumberNotation specialization and formal
  ancestry, and reach IntuitiveMathematics through WritingNumbers.
- WritingNumbers' definition and examples broaden to cover the added members. It remains an
  organizational Area. Identifiers, child definitions, specialization, progression, constraints
  and label eligibility are unchanged.

The broad NumberNotation family and general symbolic-expression concepts are not moved. These
relations change structural navigation; they do not establish notation-learning evidence merely
because a task displays a decimal or fraction.

## Source and audit parity

The clean baseline is dataset commit `134f0f2bfe9fa57846abd9d4da8995300bb4f6ba` with ontology 0.34.0.
Fresh audits before and after the pin retain all 1,547 targets, 2,019 complete generator/view
routes and 4,833 selections. Target labels, selection labels and identities, plan hashes, variant
hashes and tuple coverage records are identical.

The complete 7,751-subject audit differs only in its top-level ontology provenance and policy hash.
All evaluations, findings, summaries and stored-generation identifiers are identical. There is
no pending or invalid inference, no conflict, and the same single source range-coverage advisory.
The historical stored snapshot is evidence of parity, not a regenerated acceptance under 0.35.0.

The authored graph, activation configuration, selectors and evaluator implementation have identical
source hashes. Derived audit and evaluator identities change because they incorporate ontology
semantics. The embedded HTML review data changes only its ontology version and source hash, now
`0cf88be1ebc93b14d1230c2b637a32aa9917693efd97923b3698403cffdcaf4b`.
The surrounding prose is updated to describe the adopted five-member writing group and arithmetic
expression placement. The ontology-boundary test is updated to match those approved relations.

## Candidate coverage rules

These historical comparisons did not change activation at this checkpoint. The later
[accepted Area rule](numeric-annotation-consolidation.md#area-activation) is implemented.

| Gate | 0.34.0 covered | 0.35.0 covered | Excluded from the current 4,362 after adoption |
| --- | ---: | ---: | ---: |
| A: every Area within Arithmetic or IntuitiveMathematics | 3,732 | 3,789 | 573 |
| B: at least one such Area; every Area within those roots or FormalMathematics | 4,279 | 4,331 | 31 |
| Current policy: every Area within the three roots | 4,362 | 4,362 | 0 |

FractionNotation contributes ten additional A admissions beyond the earlier two-link projection:
six decimal-equivalence selections and four quotient-interpretation selections. Those contexts
already had arithmetic companions, so it adds no further B admissions.

The 31 contexts still excluded by B comprise 18 inequality, six sign-notation, five symbolic
expression-structure and two variable selections. B still includes the previously identified
three symbolic-operation contexts under the then-current exclusions. The later
[domain decision](numeric-annotation-consolidation.md#area-activation) and
[optional-lens enforcement](numeric-annotation-consolidation.md#shared-annotation-logic) resolve this review.

Ignored evidence is under `temp/activation-policy-v0.35-review/`: separate before/after audits,
`comparison.json`, `comparison.log` and `audit-parity.json`. Release-adoption validation logs are
under `temp/ontology-v035-adoption/`. No stored dataset image or VQA record was rewritten.

## Verification completed

- Full `npx vitest run --coverage --maxWorkers=6`: 10,135 tests across 1,082 files pass.
- Every generator meets its configured coverage thresholds. Aggregate coverage is 98.85%
  statements, 97.27% branches, 100% functions and 99.4% lines.
- `npm run check` passes all seven repository gates. Final TypeScript and documentation checks
  also pass; documentation retains the two existing historical remote-link warnings.
- `npm run check:label-dependency-review` confirms the embedded graph and activation data match
  the installed ontology and unchanged source declarations. `git diff --check` passes.

The prior three-member WritingNumbers test expectation was updated to five members, with explicit
checks for preserved formal specialization and isolated ArithmeticExpression ancestry. No runtime
implementation change was required. The passing full-suite log is
`temp/ontology-v035-adoption/test-coverage-verified.log`.
