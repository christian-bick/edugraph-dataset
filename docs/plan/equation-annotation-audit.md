# Equation annotation audit

Date: 2026-11-30. Baseline: `f5297a0678c41c3265b7f627089450078ceb0112`.
Ontology: released `0.34.0`. Optional-lens activation remains unchanged.

## Decision and scope

An equals sign does not establish that the competency concerns the form or meaning of equality.
Apply [SPEC-11](../spec-general.md#spec-11--area-changes-task-nature-scope-changes-task-context)
and [TSPEC-13](../target-spec.md#tspec-13--labels-require-observable-classification-evidence)
to the target and the actual learner task. The ontology's Equation Area remains appropriate;
the corrections concern its application to content.

| Before | After | Reason |
|---|---|---|
| `23 + 18 = □` receives Addition and Equation | Addition; preserve ExpressionOnOneSide | Calculation in an equation format does not independently assess equality. |
| `23 + □ = 41` receives Addition and Equation | Addition and ProcedureInversion; preserve ExpressionOnOneSide | The unknown is an operand; the statement format is a Scope. |
| A fraction story asking for its numerical result always receives Equation | Omit Equation for execution projections | The generator's invariant claim incorrectly covered every consumer. |
| Interpret an operation model or construct equivalent fraction decompositions | Retain Equation on the interpretation/understanding view | The final task makes the relation itself observable. |
| Judge equality, construct an equation, compare law transformations or write a formula and substitution | Retain Equation | Equation structure or meaning is part of the task. |

Review order: audit all target/view references; correct incidental claims with their owner;
verify matching and task projection; rerun coverage before considering a domain-policy change.
Unrelated label precision, range overflow, optional-lens enforcement, and finalization/replay
repairs remain separate.

## Target decisions

Seven of 35 Equation-bearing competency builders change:

| Source | Builders | Change |
|---|---|---|
| [Grade 1](../../src/spec/ccss/grade-01.ts) | unknownNumberBuilder; unknownOperandBuilder | Replace Equation with ExpressionOnOneSide. |
| [Grade 3](../../src/spec/ccss/grade-03.ts) | unknownMultiplicationDivisionBuilder | Replace Equation with ExpressionOnOneSide. |
| [Grade 4](../../src/spec/ccss/grade-04.ts) | fractionArithmeticWordProblemsBuilder; fractionMultiplicationWordProblemsBuilder; addTenthsHundredthsBuilder | Remove incidental Equation from calculation targets. |
| [Grade 5](../../src/spec/ccss/grade-05.ts) | grade5FractionArithmeticWordProblemsBuilder | Remove incidental Equation from calculation targets. |

The 20 unknown-arithmetic target variants retain their original 26 generator/view routes.
Removing Equation without preserving the statement Scope would admit 93 routes, including
ordinary vertical calculations, number lines and stories. ExpressionOnOneSide follows the
standards' explicit written-equation context; it is not an arbitrary matching restriction.

The other 28 builders retain Equation after reviewing the actual required task:

| Grade | Retained builders | Evidence |
|---|---|---|
| 1 | equalSignBuilder | Equality truth judgment. |
| 2 | evenEqualAddendsBuilder; numberArrayEquationBuilder | Equation construction. |
| 3 | divisionUnknownFactorBuilder | Rewrite division as missing-factor multiplication. |
| 4 | multiplicativeComparisonEquationBuilder; multistepLetterEquationBuilder | Interpret an equality; formalize a story. |
| 4 | rectangleAreaFormulaBuilder; rectanglePerimeterFormulaBuilder; unknownRectangleDimensionBuilder | Apply or invert a stated formula relationship. |
| 4 | decomposeFractionsBuilder; unitFractionMultipleBuilder; wholeNumberFractionMultiplicationBuilder | Construct decompositions or interpret equivalent fraction/product relationships. |
| 5 | multistepConversionProblemsBuilder | Explicit conversion-equation construction. |
| 5 | packingProductConnectionBuilder; rectangularPrismVolumeFormulasBuilder; compositeVolumeBuilder | Construct volume relationships or supply formula and substitution. |
| 5 | wholeNumberFractionQuotientProblemsBuilder; unitFractionDivisionProblemsBuilder; generalFractionProductProblemsBuilder | Explicit equation response in their distinct story consumers. |
| 6 | fractionDivisionWordProblemsBuilder | Explicit equation response. |
| 6 | checkSubstitutionBuilder; interpretSolutionProcessBuilder; modelAndSolveRationalEquationsBuilder | Equation satisfaction, solution meaning, modeling/solving. |
| 6 | modelDependentQuantityBuilder; relateEquationTableGraphBuilder; tabulateAndGraphCovariationBuilder | Construct or interpret equation/table/graph relationships. |
| 6 | fractionalPackingProductConnectionBuilder; fractionalPrismFormulasBuilder | Construct or apply fractional volume formulas. |

## Ownership corrections

The two ordinary boxed views no longer declare Equation invariantly. Their shared
[presentation profiles](../../src/visuals/views/operations/arithmetic-equation-presentation.ts)
retain Equation on law transformations, with one-sided or two-sided statement shape as required.
Shape-only law requests must complete to the law profile without changing the selected law.

The [fraction-arithmetic generator](../../src/generators/fraction/fraction-arithmetic/spec.ts)
no longer declares Equation for every projection. The interpretation and understanding views
own that claim; operation and word-problem execution views do not. This follows the role boundary
in [SPEC-V5](../spec-view.md#spec-v5--abilities-are-exclusively-view-owned) and SPEC-11.
The mathematical schema, generator implementation, task dispatch and renderers are unchanged.

The division-interpretation and division-story-creation views also reject selected generator
Equation profiles whose equation witness they do not expose. For each of the 16 removed
alternatives, the same target/generator/view already admits an alternative with identical
numeric labels and no Equation. This is a local capability constraint, not a domain-level
prohibition. Division word problems explicitly ask for an equation; inverse/execution relation
tasks expose the group-count × length-per-group = total-length relation and remain supported.

Other view references remain: equality judgment, explicit equation construction, multiplicative
comparison interpretation, algebra modeling, and requirements for a genuine equation response
or formula/substitution task. Applicability requirements do not manufacture capabilities.

## Coverage and verification

The analysis enumerates every admitted CCSS selection and resolves its annotations. The
counterfactual changes only `allAreasWithin` from Arithmetic + IntuitiveMathematics +
FormalMathematics to Arithmetic + IntuitiveMathematics; all other policy declarations stay fixed.
The tracked source diff was unchanged throughout the final audit.

| Source measure | Baseline | Corrected |
|---|---:|---:|
| Authored target variants | 1,595 | 1,595 |
| Normalized targets | 1,547 | 1,547 |
| Matched target/generator/view routes | 2,017 | 2,019 |
| Admitted annotation selections | 4,843 | 4,833 |
| Eligible under current three-root boundary | 4,378 | 4,362 |
| Eligible under proposed two-root boundary | 3,398 | 3,732 |
| Selections excluded by narrowing those roots | 980 | 630 |

Reconciliation:

- **334 existing annotations corrected:** 257 ordinary boxed selections and 77 fraction execution
  selections lose incidental Equation. These now fall within the two-root boundary.
- **16 unsupported alternatives removed:** division interpretation/story projections already have
  the same numeric annotations without Equation. Their removal reduces the current three-root
  total by 16; this is not a change to activation policy or loss of a matching route.
- **Six selections added on two legitimate routes:** Grade 4 fraction addition/subtraction word
  problems also match measurement-line-plot-problems. The displayed common unit and denominator
  make both routes genuine realizations. These statistical contexts lie outside both all-Area
  coverage boundaries.
- All **2,017 previous routes survive** after mapping the changed target identities. Only the four
  routes with unsupported Equation alternatives lose selections (15 to 10, 12 to 8, 15 to 10,
  and 6 to 4). 1,877 previous plan hashes remain identical.
- Seven builders change **33 authored target IDs**, corresponding to 31 normalized targets; two
  Grade 5 source variants already have deduplication aliases. Content-derived IDs are expected
  under [TSPEC-5](../target-spec.md#tspec-5--target-ids-are-content-hashes-not-positions).

The remaining **630** exclusions contain **453 Equation contexts** and **177 other Formal
Mathematics contexts**. Equation cases include 238 selections intended to formalize arithmetic
word problems as letter equations. A subsequent view review found that Question Mode supplied the
equation instead of eliciting its construction. That renderer defect is now repaired; see the
[before/after example and domain review](activation-domain-review.md). Other formal companions
include arithmetic expressions,
operation order, grouping symbols, inequalities and decimal notation. Correcting incidental
Equation claims therefore reduces the boundary problem but does not settle the treatment of
mixed competencies. No formal-companion exception is adopted by this change.

All 2,019 tuples enumerate completely, with no pending/invalid annotation inference, invalid
contexts, conflicts or contract errors. The sole source presence omission is the previously
known multiplication-overflow range advisory. This verifies the current dependency rules;
it does not claim that optional-lens completeness and precision have been implemented.

Focused regressions cover target meaning, law-specific boxed profiles, isolated resolver
fallbacks, and real matched fraction projections. For all 16 removed quotient alternatives,
existing replacements produce the same mathematical payload apart from the unused equation
witness, the same PRNG continuation, and byte-identical Question/Solution markup at the same seed.
Removing alternatives can change sampling weights, so this is not a promise of unchanged native
seeded output. The full-suite module-inventory fixture was also isolated from other tests'
temporary directories after a concurrent-cleanup race; production inventory logic is unchanged.

Final verification passes:

- `npx vitest run --coverage --maxWorkers=6`: **10,118 tests / 1,081 files passed**.
- `npx vite-node src/scripts/check-generator-coverage.ts`: every generator meets the configured
  statement and branch thresholds (aggregate 98.85% statements and 97.27% branches).
- `npm run check`: all repository gates pass, including source contracts, standards, documentation,
  stored split integrity and the current strict dependency gate. Existing range omissions remain
  advisory under the unchanged policy.
- Final `npm run check:types` and `git diff --check` pass.

This is a source annotation audit, not a regenerated dataset acceptance. No stored sample was
rewritten. The local 2,918-row snapshot is still the October 30 ontology-0.33 artifact and cannot
establish acceptance of these source changes. Canonical regeneration and VQA remain separate.

Ignored detailed evidence is under `temp/optional-lens-blast-radius/`: immutable
`baseline-f5297a06/`, the intermediate `after-first-correction/`, and final
`after-equation-correction/` audits, target mappings and comparisons. The audit-time tracked-source
SHA-256 (before the subsequent test-only expectation updates) is
`82d2f6933cdf475b1b82aa31dd0fe8d2f9a4c36a3b34ab2ad4882044d35ef6c8`.
