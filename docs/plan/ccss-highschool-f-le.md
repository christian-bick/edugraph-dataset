# CCSS High School F-LE Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 5 of its suggested order.

## Source Scope

The tracked high school Functions tree assigns these leaves to `highschool-f-le.ts`. The parent of F-LE.A.1a–c asks learners to distinguish situations modeled by linear and exponential functions.

| Leaf | Source quotation |
|---|---|
| `F-LE.A.1a` | “Prove that linear functions grow by equal differences over equal intervals, and that exponential functions grow by equal factors over equal intervals.” |
| `F-LE.A.1b` | “Recognize situations in which one quantity changes at a constant rate per unit interval relative to another.” |
| `F-LE.A.1c` | “Recognize situations in which a quantity grows or decays by a constant percent rate per unit interval relative to another.” |
| `F-LE.A.2` | “Construct linear and exponential functions, including arithmetic and geometric sequences, given a graph, a description of a relationship, or two input-output pairs (include reading these from a table).” |
| `F-LE.A.3` | “Observe using graphs and tables that a quantity increasing exponentially eventually exceeds a quantity increasing linearly, quadratically, or (more generally) as a polynomial function.” |
| `F-LE.A.4` | “For exponential models, express as a logarithm the solution to ab^(ct) = d where a, c, and d are numbers and the base b is 2, 10, or e; evaluate the logarithm using technology.” |
| `F-LE.B.5` | “Interpret the parameters in a linear or exponential function in terms of a context.” |

## Proposed Disposition

### Proposed Active Targets

| Prefix / competency | Builder dimensions (permutations) | Required artifact evidence | Expected production matches |
|---|---|---|---|
| `F-LE.A.2-construct-linear-model` — Construct a linear function from a described relationship | `Area.AlgebraicModeling`, `Area.AffineExpressionDependence`, `Area.NumericFunction`, `Area.Equation`, `Area.IndependentVariable`, `Area.DependentVariable`, `Ability.TextualReception`, `Ability.Formalization` (1) | Two contextual quantities and their dependence. Name the variables and write the equation with the correct rate and starting amount. | `signed-affine-quantity#signed-affine-model-construction` |
| `F-LE.A.2-determine-linear-rate-and-initial-value` — Construct a linear function from two pairs, a table, a graph or a description | `Area.NumericFunction`, `Area.AffineExpressionDependence`, `Area.AverageRateOfChange`, `Area.ConstantTerm`, `Ability.ProcedureExecution` × (`Area.OrderedCoordinatePair` / `Scope.TabularAlgebraicRepresentation` / `Scope.GraphicalAlgebraicRepresentation` + `Scope.CartesianCoordinateSystem` / `Scope.VerbalAlgebraicRepresentation`) (4) | Two observations in a pair list, table, graph or description. Use the differences to determine the rate, substitute an observation to recover the output at x = 0, and complete y = mx + b. | `signed-affine-quantity#affine-parameter-determination-from-pairs`, `signed-affine-quantity#affine-parameter-determination` |

### Proposed Beyond-Scope Entries

| Leaf / competency | Reason |
|---|---|
| None. | — |

### Proposed Intentional Equivalences

| Definition pair | Reason |
|---|---|
| `F-LE.A.2-construct-linear-model` ↔ `8.F.B.4-construct-linear-model` | Both write a linear function for two named quantities from a described relationship, with the identical builder (C3). Arithmetic sequences and exponential rules remain separate F-LE.A.2 definitions. |
| `F-LE.A.2-determine-linear-rate-and-initial-value` ↔ `8.F.B.4-determine-rate-and-initial-value` | Both complete y = mx + b from two observations given as pairs, a table, a graph or a description, with the identical builder (C3). |

### Proposed Ontology TODOs

| Leaf / competency | Ontology package | Missing ontology distinction / proposal |
|---|---|---|
| None. | — | — |

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand and ＋ means new. New module names identify proposed owners. A module id followed by an owner in parentheses, such as `indexed-sequences` (O8, F-BF), is created by the named plan under that decision of the [consolidated plan](ccss-highschool.md). This plan consumes it and waits for the owning plan. In the builder column, join shared labels with `addLabels` and apply each parenthesized alternative group with `applyLabelVariants`. A plus joins claims required in the same artifact.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `F-LE.A.1a-prove-equal-differences` — Prove the equal-difference law | `Area.AffineExpressionDependence` + `Area.AverageRateOfChange` + `Scope.DirectProof` + `Ability.DeductiveReasoning` + `Ability.TextualArticulation` | Derive f(x+h)−f(x)=mh for an arbitrary starting input x and fixed interval h. Explain in a written argument why the difference is independent of x. | `equal-interval-growth-proofs` | ＋ `growth-model-laws` | ＋ `equal-interval-growth-proof` |
| `F-LE.A.1a-prove-equal-factors` — Prove the equal-factor law | `Area.ExponentialExpressionDependence` + `Area.ExponentLaws` + `Scope.DirectProof` + `Ability.DeductiveReasoning` + `Ability.TextualArticulation` | For g(x)=abˣ, derive g(x+h)=bʰg(x) using the exponent addition law. Explain in a written argument why the factor depends on h alone. | `equal-interval-growth-proofs` | ＋ `growth-model-laws` | ＋ `equal-interval-growth-proof` |
| `F-LE.A.1b-recognize-constant-rate` — Recognize constant additive change in context | `Area.AffineExpressionDependence` + `Area.AverageRateOfChange` + `Scope.VerbalAlgebraicRepresentation` + `Ability.ConceptClassification` | Select the situation with a fixed change in output units for each input unit from accounts contrasting fixed addition with a fixed percentage of the preceding amount. Include an affine example with a nonzero starting value. | `growth-situation-classification` | ＋ `growth-model-laws` | ＋ `growth-situation-classification` |
| `F-LE.A.1c-recognize-constant-percent` — Recognize constant percent growth or decay | `Area.ExponentialExpressionDependence` + `Scope.VerbalAlgebraicRepresentation` + `Ability.ConceptClassification` | Select the account in which the same percentage applies to each successive current amount. Contrast it with a fixed addition referenced to the original amount. Include growth and decay across draws. | `growth-situation-classification` | ＋ `growth-model-laws` | ＋ `growth-situation-classification` |
| `F-LE.A.2-construct-arithmetic-sequence` — Construct an arithmetic sequence | `Area.ArithmeticSequence` + `Ability.Formalization` × source. A data source adds `Scope.SymbolicAlgebraicRepresentation` and one of (`Scope.GraphicalAlgebraicRepresentation` + `Scope.CartesianCoordinateSystem` / `Area.OrderedCoordinatePair` / `Area.OrderedCoordinatePair` + `Scope.TabularAlgebraicRepresentation`). The description source adds `Area.AlgebraicModeling` + `Scope.VerbalAlgebraicRepresentation` and equals the arithmetic permutation of the F-BF.A.2 modeling definition. | Recover and write the rule from the given graph, verbal relationship, two indexed terms, or two table entries. Label the first index and keep the integer domain in the answer. A graph shows disconnected points. | `construct-growth-rules` | `indexed-sequences` (O8, F-BF) | ＋ `growth-rule-construction` for the data sources, `sequence-context-model` (F-BF) for the description source |
| `F-LE.A.2-construct-multiplicative-rule` — Construct an exponential function or geometric sequence | `Ability.Formalization` × family (`Area.NumericFunction` + `Area.ExponentialExpressionDependence` / `Area.GeometricSequence`) × source. A data source adds `Scope.SymbolicAlgebraicRepresentation` and one of (`Scope.GraphicalAlgebraicRepresentation` + `Scope.CartesianCoordinateSystem` / `Area.OrderedCoordinatePair` / `Area.OrderedCoordinatePair` + `Scope.TabularAlgebraicRepresentation`). The description source uses the modeling labels of its family. For the function it adds `Area.AlgebraicModeling` + `Area.Equation` + `Area.IndependentVariable` + `Area.DependentVariable` + `Ability.TextualReception` and equals the exponential permutation of the F-BF.A.1a explicit-rule definition. For the sequence it adds `Area.AlgebraicModeling` + `Scope.VerbalAlgebraicRepresentation` and equals the geometric permutation of the F-BF.A.2 modeling definition. | Recover and write the multiplicative rule from the given graph, verbal relationship, two pairs, or two table entries. Make the model family explicit when the data alone underdetermine it. Show discrete indexing for a sequence. | `construct-growth-rules` | ＋ `growth-model-laws`, `indexed-sequences` (O8, F-BF) | ＋ `growth-rule-construction` for the data sources, `algebra-dependent-equation-model` (O15, expanded in A-CED) and `sequence-context-model` (F-BF) for the description source |
| `F-LE.A.3-observe-eventual-dominance` — Observe eventual exponential dominance | `Area.ExponentialExpressionDependence` + `Area.FunctionEndBehavior` + `Scope.GraphicalAlgebraicRepresentation` + `Scope.TabularAlgebraicRepresentation` + `Ability.InductiveReasoning` × (`Area.AffineExpressionDependence` / `Area.QuadraticExpressionDependence` / `Area.PolynomialExpressionDependence`) | Read the graph and associated table for both laws. Describe which eventually stays larger as input increases, including examples in which the polynomial leads at first. Show the laws and a horizon past the final crossing. | `eventual-growth-comparison` | △ `paired-function-relations` | ＋ `eventual-growth-comparison` |
| `F-LE.A.4-express-logarithmic-solution` — Express an exponential-model solution as a logarithm | `Area.ExponentialExpressionDependence` + `Area.EquationSolving` + `Area.Logarithm` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.ProcedureExecution` | Given ab^(ct)=d in context, isolate the power and express t=log_b(d/a)/c. Retain the exact expression. Use b from {2, 10, e} across draws. | `logarithmic-model-solutions` | `exponential-logarithm-relations` (F-BF.B.5) | ＋ `exponential-model-exact-solution` |
| `F-LE.A.4-evaluate-logarithmic-solution` — Use technology to evaluate the logarithmic expression | `Area.ExponentialExpressionDependence` + `Area.Logarithm` + `Area.NumericApproximation` + `Scope.NumericalCalculator` + `Ability.ProcedureExecution` | Provide the model and its exact logarithmic solution. Elicit a valid calculator entry and a rounded value in context. The solution shows the expression entered, display and requested precision. | `logarithmic-model-solutions` | `exponential-logarithm-relations` (F-BF.B.5) | ＋ `calculator-expression-evaluation` |
| `F-LE.B.5-interpret-model-parameters` — Interpret the parameters of a contextual function | `Area.NumericFunction` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Interpretation` × (`Area.AffineExpressionDependence` + `Area.AverageRateOfChange` + `Area.ConstantTerm` / `Area.ExponentialExpressionDependence` + `Area.Coefficient` + `Area.PowerBase`) | Give the rule with its numbers, named quantities and units. Ask what each number means. For mx+c address change per unit and value at zero. For abˣ address initial amount and per-unit factor, including decay. In a model with exponent ct, explain the time scaling and distinguish b from the per-unit factor bᶜ. | `interpret-growth-parameters` | `signed-affine-quantity`, ＋ `growth-model-laws` | △ `affine-parameter-interpretation`, ＋ `growth-parameter-interpretation` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 2 | 5 |
| `implementationTodos` | 10 | 23 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 2 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Equal intervals.** A constant additive change belongs to `AffineExpressionDependence` with `AverageRateOfChange`. The exponential proof uses a pure multiplicative model with positive base unequal to one and nonzero initial amount. A vertical offset would invalidate the constant-factor conclusion for the original outputs. In a percent story the reference is the preceding amount. Stating the same percent of the original principal each period can describe linear growth.
2. **Discrete inputs.** An arithmetic sequence admits an affine rule on its integer index. A geometric sequence has a fixed consecutive-term factor. Keep `GeometricSequence` as its own family choice so zero or negative factors need no positive-base real extension. Use consecutive nonzero observations when the ratio would otherwise be ambiguous. The sequence labels specialize `NumericFunction`, so each sequence alternative uses its specific label. State the starting index and restrict the requested rule to the given family. Graphs of sequences show disconnected points.
3. **Long-run comparison.** `FunctionEndBehavior` applies to the question about the tail. Make both functions identifiable and supply increasing inputs and comparable outputs. In the broader polynomial case, draw a genuinely higher degree with positive leading coefficient. A paired graph and table let a learner describe the eventual order, while the named laws and a mathematically verified tail support the solution. Include larger input windows and ask what happens to the vertical gap as input increases without bound. A crossing on one finite plot alone cannot establish permanence.
4. **Logarithms and tools.** Choose nondegenerate parameters with a≠0, c≠0 and d/a>0, and a model domain containing the solution. Include base e and non-integer answers that warrant numerical evaluation. An explicit numerical-calculator representation and a worked entry can evidence technology use in this image medium. Model parameters in F-LE.B.5 retain their roles and units under a named choice of time unit.
5. **Parameters of a contextual rule.** `Area.Parameter` names a variable held fixed within one member of a family. In a concrete model such as C(t) = 25t + 40 the interpreted objects are numbers, and the label does not say which quantity is meant. The affine profile names the rate and the initial value with `Area.AverageRateOfChange` and `Area.ConstantTerm`, as `8.F.B.4-interpret-rate-and-initial-value` does. The exponential profile names the initial amount with `Area.Coefficient` and the growth factor with `Area.PowerBase`, the base of the power. No ontology change is needed.
6. **Linear functions and Grade 8 (C3).** Constructing a linear function from a description, a graph, two pairs or a table is the complete competency of the two `8.F.B.4` construction definitions. Two active targets reuse the Grade 8 builders, generator and views and are declared equivalent. An arithmetic sequence adds an integer index domain with a stated first index, so it is a definition of its own on `indexed-sequences` (O8). The exponential rules stay in one definition on `growth-model-laws` (O4).
7. **Proofs and technology.** The two equal-interval laws are formal proofs and carry `Scope.DirectProof`, `Ability.DeductiveReasoning` and `Ability.TextualArticulation` (C1). The standard names technology for the logarithm evaluation and expects no hand method, so the calculator task is a competency of its own (C6). Its view `calculator-expression-evaluation` is one leaf for calculator entries, and F-TF.B.7 reuses it (C5).

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Equal-interval proofs | `Area.AffineExpressionDependence`, `Area.AverageRateOfChange` or `Area.ExponentialExpressionDependence`, `Area.ExponentLaws` | `growth-model-laws` generator | Admissible symbolic family and equal-length intervals based at arbitrary inputs, with a constant slope or factor derived from the law. |
| Equal-interval proofs | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `equal-interval-growth-proof` view | Elicit a general written derivation. A learner must justify the equality for every permitted starting value (C1). |
| Recognizing change | `Area.AffineExpressionDependence`, `Area.AverageRateOfChange` or `Area.ExponentialExpressionDependence` | `growth-model-laws` generator | Quantities, units, initial conditions, matched durations, and distractor laws distinguish fixed addition from a fixed proportion of each current value. |
| Recognizing change | `Scope.VerbalAlgebraicRepresentation`, `Ability.ConceptClassification` | `growth-situation-classification` view | Present the situations in words and ask the learner to classify them from what stays constant. |
| Linear function construction | `Area.AlgebraicModeling`, `Area.AffineExpressionDependence`, `Area.NumericFunction`, `Area.Equation`, `Area.IndependentVariable`, `Area.DependentVariable`, `Area.AverageRateOfChange`, `Area.ConstantTerm` | `signed-affine-quantity` generator | The live signed-affine draw supplies two named quantities, a rate, an initial value and two observations of the rule. |
| Linear function construction | `Ability.TextualReception`, `Ability.Formalization` | `signed-affine-model-construction` view | Read the described relationship and write the equation with named variables. |
| Linear function construction | `Area.OrderedCoordinatePair`, `Scope.TabularAlgebraicRepresentation`, `Scope.GraphicalAlgebraicRepresentation`, `Scope.CartesianCoordinateSystem`, `Scope.VerbalAlgebraicRepresentation`, `Ability.ProcedureExecution` | `affine-parameter-determination-from-pairs` and `affine-parameter-determination` views | Show two observations as a pair list, table, graph or description. Determine the rate from the differences and the initial value by substitution. |
| Rule construction | `Area.ArithmeticSequence`, `Area.GeometricSequence`, `Area.NumericFunction`, `Area.ExponentialExpressionDependence`, `Area.AlgebraicModeling`, `Area.Equation`, `Area.IndependentVariable`, `Area.DependentVariable`, optional `Area.OrderedCoordinatePair` | `growth-model-laws` for exponential laws, `indexed-sequences` (O8, F-BF) for discrete cases | Each generator supplies coefficients, domain or index origin and sufficient exact input-output evidence for one rule within the stated family. A description source names the quantities and their roles. |
| Rule construction | `Scope.SymbolicAlgebraicRepresentation` with `Scope.GraphicalAlgebraicRepresentation` and `Scope.CartesianCoordinateSystem`, or with `Scope.TabularAlgebraicRepresentation`, and `Ability.Formalization` | `growth-rule-construction` view | Display the selected data source. Ask for the rule in symbols. With bare pairs print the coordinates directly. In the table condition the learner must extract the pairs. |
| Rule construction | `Scope.VerbalAlgebraicRepresentation` or `Ability.TextualReception`, with `Ability.Formalization` | `algebra-dependent-equation-model` view (O15, expanded in A-CED) for the exponential function, `sequence-context-model` view (F-BF) for sequences | Present the relationship in words. Ask for the function rule with named variables or for the indexed sequence model. |
| Eventual dominance | `Area.ExponentialExpressionDependence`, `Area.FunctionEndBehavior` and the selected affine, quadratic or polynomial dependence | `paired-function-relations` generator | Supply the two named functions on a common unbounded input domain, with a positive exponential coefficient, base greater than one, comparable scales, and verifiable witnesses to their eventual ordering. |
| Eventual dominance | `Scope.GraphicalAlgebraicRepresentation`, `Scope.TabularAlgebraicRepresentation`, `Ability.InductiveReasoning` | `eventual-growth-comparison` view | Prompt a general observation from the curves and rows, including what happens beyond the displayed crossing. |
| Logarithmic solution and evaluation | `Area.ExponentialExpressionDependence`, `Area.Logarithm`, and either `Area.EquationSolving` for symbolic solving or `Area.NumericApproximation` for numerical evaluation | `exponential-logarithm-relations` generator (F-BF.B.5) | Give a valid model, equation, domain, and exact logarithmic solution. Coefficients and target output must agree with the reported value. This plan adds the contextual model equation ab^(ct)=d as a profile. |
| Logarithmic solution | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution` | `exponential-model-exact-solution` view | Require isolation of the power and an exact logarithmic expression for the unknown. |
| Logarithmic evaluation | `Scope.NumericalCalculator`, `Ability.ProcedureExecution` | `calculator-expression-evaluation` view | The question requires calculator entry and approximation. The worked answer shows the numerical result and how to reproduce it. F-TF.B.7 reuses the view for inverse trigonometric entries (C5). |
| Parameter interpretation | `Area.NumericFunction` with `Area.AffineExpressionDependence`, `Area.AverageRateOfChange`, `Area.ConstantTerm`, or with `Area.ExponentialExpressionDependence`, `Area.Coefficient`, `Area.PowerBase` | `signed-affine-quantity` or `growth-model-laws` generator | The function family and its numbers specify the modeled law, a reference input and the units of the two quantities. The exponential law shows its initial amount as the coefficient and its growth factor as the base of the power. |
| Parameter interpretation | `Scope.SymbolicAlgebraicRepresentation`, `Ability.Interpretation` | `affine-parameter-interpretation` view with a new symbolic profile, `growth-parameter-interpretation` view for exponential rules | Show the expression and ask the learner to connect each number to the starting level and to the change over one input unit. |

#### Expected Active Matches

- `F-LE.A.2-construct-linear-model` → `signed-affine-quantity#signed-affine-model-construction`.
- `F-LE.A.2-determine-linear-rate-and-initial-value` → `signed-affine-quantity#affine-parameter-determination-from-pairs` for the pair list and `signed-affine-quantity#affine-parameter-determination` for the table, graph and description.

The two active targets add five active permutations on the pairs that serve their Grade 8 equivalents. No pair is removed. Each implementation TODO must have no genuine production path until its reviewed implementation is complete. The Pass 1 probe returned no pairs for the original labels. The revised labels were not probed again.

#### Matching-Diff Review

1. Confirm that the two active targets match exactly the pairs of `8.F.B.4-construct-linear-model` and `8.F.B.4-determine-rate-and-initial-value`, and that every pre-existing Grade 8 pair remains available. Inspect `signed-affine-quantity#affine-parameter-interpretation` against the affine profile of F-LE.B.5. The live view interprets the rate and initial value from a table or graph. The proposed profile displays the rule in symbols and stays without a pair until the view has that profile.
2. Inspect `paired-function-relations#function-property-comparison` for accidental matches. Its current payload compares affine rates or monotonicity on a finite interval. F-LE.A.3 needs an exponential, a polynomial and long-run behavior.
3. Check percent and power-law exercise matches. Computing a percent once, recognizing proportionality through the origin or simplifying a numerical power would leave the model-family claim unsupported.
4. Check the four shared permutations for rules constructed from a description. F-BF.A.1a shares the affine and exponential function rules. Its affine permutation should match the same live pair as `F-LE.A.2-construct-linear-model` and `8.F.B.4-construct-linear-model`. Verify that both exponential permutations reach `growth-model-laws#algebra-dependent-equation-model`, the O4 generator with the O15 equation view. F-BF.A.2 shares the arithmetic and geometric sequence rules. Check each against the same indexed-sequence generator and modeling view in both plans.
5. Check that `Area.Coefficient` and `Area.PowerBase` on the exponential profile of F-LE.B.5 admit no exponent-arithmetic or term-structure view that lacks the contextual model.

#### Distinctness Review

- F-LE.A.1 asks learners to prove a law or recognize a process in context. F-LE.A.2 asks them to recover a symbolic rule. Its two linear-function definitions are declared equivalent to `8.F.B.4-construct-linear-model` and `8.F.B.4-determine-rate-and-initial-value`, respectively.
- The F-BF.A.1a explicit-rule definition contains the single permutation of `F-LE.A.2-construct-linear-model`. Its exponential permutation also overlaps with the description source of `F-LE.A.2-construct-multiplicative-rule`. F-BF.A.1a includes a quadratic family, so neither F-LE definition is equivalent to the whole explicit-rule target (`TSPEC-8`). The described affine and exponential rules also share label sets with the explicit alternatives of `A-CED.A.2-model-quantity-relationship`, which also covers implicit relations. The described arithmetic and geometric sequences share their label sets with the F-BF.A.2 modeling definition. These exact permutations should deduplicate when active.
- F-LE.A.3 asks about eventual order for a pair of named families. F-IF.C.9 compares properties across representations. F-IF.C.8b rewrites exponentials to expose and interpret growth or decay. F-LE.B.5 interprets given parameter roles.
- F-BF.B.5 uses the inverse relationship between exponentials and logarithms. F-LE.A.4 requires a logarithmic solution for a specified model family, followed by numerical tool evaluation. The algebraic solution and calculator tasks have separately observable outcomes.
- The affine and exponential members of F-LE.B.5 share one parameter-interpretation action. Their union remains in a single implementation definition pending coverage of both. The affine member is adjacent to `8.F.B.4-interpret-rate-and-initial-value`. It shares the Areas and the Ability and adds `Scope.SymbolicAlgebraicRepresentation` where Grade 8 uses a table or a graph. S-ID.B.6 fits the same function families to data and follows these family labels (O13). Review every identity, overlap and containment in `target-distinctness.md` during Pass 2.

## Open Questions

1. Should the linear-function cases of F-LE.A.2 be two active targets equivalent to `8.F.B.4` as proposed, or stay in one implementation TODO together with arithmetic sequences (`TSPEC-3`)?
2. Should `F-LE.A.2-construct-arithmetic-sequence` also carry `Area.AffineExpressionDependence`, as the original additive definition did?
