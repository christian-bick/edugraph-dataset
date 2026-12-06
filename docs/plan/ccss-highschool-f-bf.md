# CCSS High School F-BF Target-Spec Plan

## Source Scope

The tracked High School → F-BF tree supplies the exact leaf text below. F-BF.A.1 asks for a function describing a relationship between two quantities. F-BF.B.4 asks for inverse functions. Their substandards carry the dispositions. The planned source file is `src/spec/ccss/highschool-f-bf.ts`.

| Leaf | Source quotation |
|---|---|
| `F-BF.A.1a` | “Determine an explicit expression, a recursive process, or steps for calculation from a context.” |
| `F-BF.A.1b` | “Combine standard function types using arithmetic operations. For example, build a function that models the temperature of a cooling body by adding a constant function to a decaying exponential, and relate these functions to the model.” |
| `F-BF.A.1c` | “Compose functions. For example, if T(y) is the temperature in the atmosphere as a function of height, and h(t) is the height of a weather balloon as a function of time, then T(h(t)) is the temperature at the location of the weather balloon as a function of time.” |
| `F-BF.A.2` | “Write arithmetic and geometric sequences both recursively and with an explicit formula, use them to model situations, and translate between the two forms.” |
| `F-BF.B.3` | “Identify the effect on the graph of replacing f(x) by f(x) + k, k f(x), f(kx), and f(x + k) for specific values of k (both positive and negative); find the value of k given the graphs. Experiment with cases and illustrate an explanation of the effects on the graph using technology. Include recognizing even and odd functions from their graphs and algebraic expressions for them.” |
| `F-BF.B.4a` | “Solve an equation of the form f(x) = c for a simple function f that has an inverse and write an expression for the inverse. For example, f(x) =2 x^(3) or f(x) = (x+1)/(x–1) for x ≠1.” |
| `F-BF.B.4b` | “Verify by composition that one function is the inverse of another.” |
| `F-BF.B.4c` | “Read values of an inverse function from a graph or a table, given that the function has an inverse.” |
| `F-BF.B.4d` | “Produce an invertible function from a non-invertible function by restricting the domain.” |
| `F-BF.B.5` | “Understand the inverse relationship between exponents and logarithms and use this relationship to solve problems involving logarithms and exponents.” |

## Proposed Disposition

### Proposed Active Targets

| Prefix / competency | Builder dimensions (permutations) | Required artifact evidence | Expected production matches |
|---|---|---|---|
| None. | — | — | — |

### Proposed Beyond-Scope Entries

| Leaf / competency | Reason |
|---|---|
| None. | — |

### Proposed Intentional Equivalences

| Definition pair | Reason |
|---|---|
| None. | — |

### Proposed Ontology TODOs

| Leaf / competency | Ontology package | Missing ontology distinction / proposal |
|---|---|---|
| None. | — | — |

### Proposed Implementation TODOs

Each row is a builder. `+` joins labels supplied to `addLabels`. Each parenthesized alternative is a dimension supplied to `applyLabelVariants`. For package ownership, a bare module id means reuse, △ means expand and ＋ means new. New module ids are provisional.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `F-BF.A.1a` Derive an explicit function rule from a context | `Area.AlgebraicModeling` + `Area.NumericFunction` + `Area.AlgebraicExpression` + `Scope.VerbalAlgebraicRepresentation` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Formalization` | Give the quantities, their admissible inputs and the relationship in words. Ask for the output as an expression in the input. The answer must work for every admissible input. | `context-function-rules` | ＋ `context-function-rules` | ＋ `context-explicit-function` |
| `F-BF.A.1a` Derive a recursive process from a context | `Area.AlgebraicModeling` + `Area.RecursiveSequence` + `Scope.VerbalAlgebraicRepresentation` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Formalization` | A process describes how the quantity changes with successive periods. Elicit its starting index, initial value or values, and update rule with the valid index range. | `context-sequence-models` | ＋ `indexed-sequences` | ＋ `context-recursive-rule` |
| `F-BF.A.1a` Derive steps for calculating the output from an input | `Area.NumericFunction` + `Scope.VerbalAlgebraicRepresentation` + `Ability.ProcedureDerivation` | Give a contextual relationship and ask the learner to develop an ordered calculation that works for an arbitrary admissible input. The solution traces a sample input and states why the steps implement the relationship. | `context-function-rules` | ＋ `context-function-rules` | ＋ `context-function-calculation-steps` |
| `F-BF.A.1b` Build a function by pointwise arithmetic | `Area.FunctionArithmetic` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Formalization` | Give functions of a common input and a reason to combine their outputs. Ask for the new rule. Draw sums, differences, products and quotients, retaining each original restriction and excluding zero denominators. | `combine-function-rules` | ＋ `combined-function-rules` | ＋ `function-arithmetic-model` |
| `F-BF.A.1c` Construct the composite of given functions | `Area.FunctionComposition` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Formalization` | Show labeled input, intermediate and output quantities. Ask for their composite. The solution substitutes the inner output into the outer rule in order and respects both domains. | `combine-function-rules` | ＋ `combined-function-rules` | ＋ `function-composition-model` |
| `F-BF.A.2` Write a sequence recursively | `Area.RecursiveSequence` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Formalization` × (`Area.ArithmeticSequence` or `Area.GeometricSequence`) | State the starting index and enough information to determine a constant difference or factor. Ask for an initial term and recurrence defining every later term. | `sequence-representations` | ＋ `indexed-sequences` | ＋ `sequence-write-recursion` |
| `F-BF.A.2` Write an explicit sequence formula | `Area.AlgebraicExpression` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Formalization` × (`Area.ArithmeticSequence` or `Area.GeometricSequence`) | Give a starting term, index and difference or factor. Ask for an expression for term n, including the offset of the index. It must determine that term independently of preceding terms. | `sequence-representations` | ＋ `indexed-sequences` | ＋ `sequence-write-formula` |
| `F-BF.A.2` Model a situation with a sequence | `Area.AlgebraicModeling` + `Scope.VerbalAlgebraicRepresentation` + `Ability.Formalization` × (`Area.ArithmeticSequence` or `Area.GeometricSequence`) | Ask for an indexed model of the quantities in a situation, the meaning of its first term and step, and an output in context. Accept an equivalent recursive or explicit model. | `context-sequence-models` | ＋ `indexed-sequences` | ＋ `sequence-context-model` |
| `F-BF.A.2` Translate between recursive and explicit sequence rules | `Area.RecursiveSequence` + `Area.AlgebraicExpression` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.ProcedureExecution` × (`Area.ArithmeticSequence` or `Area.GeometricSequence`) | Supply either form and require the other. The index set, initial condition and all subsequent terms must agree. Draw both directions for each sequence family. | `sequence-representations` | ＋ `indexed-sequences` | ＋ `sequence-convert-rule` |
| `F-BF.B.3` Identify the graph effect of an input or output change | `Area.FunctionTransformation` + `Scope.GraphicalAlgebraicRepresentation` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Interpretation` | Give a source curve and transformed rule with a specified nonzero parameter. Ask how identifiable points and the domain move. Vary inside/outside, addition/multiplication and both signs. | `function-graph-transformations` | ＋ `transformed-function-graphs` | ＋ `function-transformation-effect` |
| `F-BF.B.3` Recover the transformation parameter from graphs | `Area.FunctionTransformation` + `Scope.GraphicalAlgebraicRepresentation` + `Ability.ProcedureInversion` | Name the transformation form and show the original and changed graphs on calibrated axes. Ask for the signed parameter. Use identifiable features that determine it uniquely. | `function-graph-transformations` | ＋ `transformed-function-graphs` | ＋ `function-transformation-parameter` |
| `F-BF.B.3` Investigate transformation cases and illustrate an explanation using technology | `Area.FunctionTransformation` + `Scope.GraphicalAlgebraicRepresentation` + `Scope.DigitalGraphingTool` + `Ability.InductiveReasoning` + `Ability.VisualArticulation` | A graphing-tool investigation sheet asks the learner to choose contrasting parameter settings, record plotted cases and annotate how the graph changes. The worked answer shows the entered settings and plots, with an observation grounded in the cases. | `function-graph-transformations` | ＋ `transformed-function-graphs` | ＋ `function-transform-case-investigation` |
| `F-BF.B.3` Recognize even and odd functions in graphical and algebraic form | `Ability.ConceptClassification` × (`Area.EvenFunctionSymmetry` or `Area.OddFunctionSymmetry`) × (`Scope.GraphicalAlgebraicRepresentation` or `Scope.SymbolicAlgebraicRepresentation`) | Classify from a graph on a negation-closed domain or from a rule on that domain. Show reflection across the vertical axis or half-turn about the origin, or verify the corresponding identity in the expression. Include a contrast case where appropriate. | `function-parity-classification` | ＋ `function-parity-cases` | ＋ `function-parity-classification` |
| `F-BF.B.4a` Solve for the input of an invertible rule at a given output | `Area.EquationSolving` + `Area.OneToOneFunction` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.ProcedureInversion` | Give an injective rule and a specified output. Ask for its preimage over the stated domain. Use outputs in the range and check the returned input in the original rule. | `inverse-function-analysis` | ＋ `invertible-function-relations` | ＋ `invertible-function-preimage` |
| `F-BF.B.4a` Write an expression for the inverse function | `Area.FunctionInversion` + `Area.AlgebraicExpression` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Formalization` | Give a simple invertible formula on a stated domain. Obtain the inverse expression at an arbitrary output, exchange the domain and image, and retain denominator or branch restrictions. | `inverse-function-analysis` | ＋ `invertible-function-relations` | ＋ `function-write-inverse` |
| `F-BF.B.4b` Verify a proposed inverse by composition | `Area.FunctionInversion` + `Area.FunctionComposition` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.CorrectnessEvaluation` | Give candidate formulas and domains. Ask whether they are inverse. Evaluate both orders and test the identity on the corresponding sets, including domain and image compatibility. | `inverse-function-analysis` | ＋ `invertible-function-relations` | ＋ `function-verify-inverse` |
| `F-BF.B.4c` Read inverse values from a graph or table | `Area.FunctionInversion` + `Ability.InformationExtraction` × (`Scope.GraphicalAlgebraicRepresentation` or `Scope.TabularAlgebraicRepresentation`) | Supply an original relation guaranteed to be invertible. Given an output, locate its unique input on the curve or in the table and return that input as the inverse value. | `inverse-function-analysis` | ＋ `invertible-function-relations` | ＋ `function-read-inverse` |
| `F-BF.B.4d` Restrict the domain to make a function invertible | `Area.FunctionDomain` + `Area.OneToOneFunction` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.ConceptSpecification` | Supply a rule and distinct inputs sharing an output. Ask for a domain restriction that keeps a meaningful branch and explain why it makes the restricted function injective. Accept alternative valid restrictions allowed by the prompt. | `inverse-function-analysis` | ＋ `invertible-function-relations` | ＋ `function-restrict-domain` |
| `F-BF.B.5` Explain why exponentials and logarithms undo one another | `Area.Logarithm` + `Area.Exponentiation` + `Area.FunctionInversion` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.Interpretation` | Give a valid base and show corresponding exponential and logarithmic statements. Ask how their input and output roles reverse and why the equivalence holds for the stated domain. | `exponential-logarithm-inverses` | ＋ `exponential-logarithm-relations` | ＋ `explain-exponential-log-inverse` |
| `F-BF.B.5` Solve problems using the exponential–logarithmic inverse relationship | `Area.Logarithm` + `Area.Exponentiation` + `Area.EquationSolving` + `Scope.SymbolicAlgebraicRepresentation` + `Ability.ProcedureExecution` | Require a choice of logarithmic or exponential form to solve for an unknown in the given problem. The solution shows the inverse step and checks base and argument restrictions. | `exponential-logarithm-inverses` | ＋ `exponential-logarithm-relations` | ＋ `solve-exponential-log-inverse` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 20 | 28 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Context and sequence structure.** The pinned `edugraph-ts` 0.39.0 catalog distinguishes algebraic modeling, indexed arithmetic and geometric sequences, and recursive definitions. The recursive contextual task uses successive input periods and gives the initial conditions needed for a unique model. The ordered-calculation task can use a fixed sequence of operations on a single input. A contextual story belongs in the artifact wherever the builder claims `VerbalAlgebraicRepresentation`.
2. **Operations and compositions.** `FunctionArithmetic` covers pointwise operations on outputs at a shared input. `FunctionComposition` covers ordered substitution, including whether the inner output is a valid outer input. The cooling and balloon examples illustrate those relationships. The example contexts can vary. The quotient rule must preserve input restrictions even when its written expression simplifies.
3. **Sequence representations.** Writing a recurrence requires initial data and an index range. Writing the general term requires direct dependence on its index. Translating requires a supplied source form and preservation of the entire indexed sequence. Both formula directions belong in that generator/view contract. `F-IF.A.3` concerns recognizing sequences as functions with integer domains. `F-LE.A.2` constructs linear or exponential models from descriptions, graphs, tables or ordered pairs, including the corresponding sequences.
4. **Graph transformations and symmetry.** The inside and outside cases and the sign of the parameter are mathematical draws within `FunctionTransformation`. A horizontal scaling must use the reciprocal factor for displayed x-coordinates. Translation and scaling are distinguishable only on suitable curves. The parameter-recovery task excludes ambiguous cases, such as a horizontal reflection of an even function when identifying the sign. Parity classification requires a domain closed under negation and global evidence. Permit both classifications for the zero function when it appears.
5. **Graphing technology.** `DigitalGraphingTool` explicitly includes software for exploring plotted relationships. A static exercise can direct a learner to choose graphing settings, record several results and illustrate an explanation, with the solution showing the selected expressions, parameters, axes and curves. A decorative software frame around a single graph supplies insufficient evidence.
6. **Inverse functions.** Every inverse task states or establishes the original domain and image. Solving an equation for a given output, deriving the full inverse rule, checking two compositions, reading an inverse value, and choosing an injective branch elicit different evidence. Logarithmic inversion preserves the base restrictions and positivity of the logarithm argument. A calculation that only simplifies exponents cannot establish this relationship.

### Implementation Design Decisions

#### Label Ownership

The generator and leaf view in each disposition row supply its exact conjunction. The generator rows below collect the Areas owned by each payload family across those rows. Representation and Ability claims belong to the named leaf view. A repeated package id collects the union of its listed roles in a single implementation definition.

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| `context-function-rules` family | `Area.AlgebraicModeling`, `Area.NumericFunction`, `Area.AlgebraicExpression` | Generator `context-function-rules` | A quantitative situation, its admissible inputs and an exact rule for each output support explicit expressions and general calculation steps. |
| `indexed-sequences` family | `Area.AlgebraicModeling`, `Area.RecursiveSequence`, `Area.ArithmeticSequence`, `Area.GeometricSequence`, `Area.AlgebraicExpression` | Generator `indexed-sequences` | The indexed sequence fixes a starting index, initial term or terms and a general law. Arithmetic and geometric cases obey a constant difference or factor. Context cases identify the quantity attached to each index. A closed form denotes the nth term directly. |
| `combined-function-rules` family | `Area.FunctionArithmetic`, `Area.FunctionComposition` | Generator `combined-function-rules` | Both component rules and domains are supplied. Pointwise arithmetic aligns their inputs, while composition feeds one output into the other input. |
| `transformed-function-graphs` family | `Area.FunctionTransformation` | Generator `transformed-function-graphs` | A base rule, transformed rule, signed parameter, corresponding points and transformed input domain determine each pair of curves. |
| `function-parity-cases` family | `Area.EvenFunctionSymmetry`, `Area.OddFunctionSymmetry` | Generator `function-parity-cases` | An exact rule and domain support a symmetry test throughout that domain. A full graph or stated continuation supports the same test from a picture. |
| `invertible-function-relations` family | `Area.EquationSolving`, `Area.OneToOneFunction`, `Area.FunctionInversion`, `Area.AlgebraicExpression`, `Area.FunctionComposition`, `Area.FunctionDomain` | Generator `invertible-function-relations` | The rule, domain, image, mapping witnesses, inverse when defined, and allowed restricted branches support the exact row. Both domains of a composition and any non-admissible inputs are retained. |
| `exponential-logarithm-relations` family | `Area.Logarithm`, `Area.Exponentiation`, `Area.FunctionInversion`, `Area.EquationSolving` | Generator `exponential-logarithm-relations` | Paired equations share an admissible base and argument. Their exchanged quantities supply the inverse relation, and algebraic witnesses establish each solution. |
| `F-BF.A.1a` Derive an explicit function rule from a context | `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Leaf view `context-explicit-function` | Read the context and write one symbolic expression for the output. |
| `F-BF.A.1a` Derive a recursive process from a context | `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Leaf view `context-recursive-rule` | Translate the stated update into an indexed recurrence with initial conditions. |
| `F-BF.A.1a` Derive steps for calculating the output from an input | `Scope.VerbalAlgebraicRepresentation`, `Ability.ProcedureDerivation` | Leaf view `context-function-calculation-steps` | Develop a reusable procedure from the words describing the quantities. |
| `F-BF.A.1b` Build a function by pointwise arithmetic | `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Leaf view `function-arithmetic-model` | Write the pointwise rule for the required combination of component functions. |
| `F-BF.A.1c` Construct the composite of given functions | `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Leaf view `function-composition-model` | Write the composite rule in the required order, relating its input and output quantities. |
| `F-BF.A.2` Write a sequence recursively | `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Leaf view `sequence-write-recursion` | Write a recurrence and initial value in symbols. |
| `F-BF.A.2` Write an explicit sequence formula | `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Leaf view `sequence-write-formula` | Write a formula for the nth term using its index. |
| `F-BF.A.2` Model a situation with a sequence | `Scope.VerbalAlgebraicRepresentation`, `Ability.Formalization` | Leaf view `sequence-context-model` | Turn a described situation into an indexed quantitative rule and interpret its index. |
| `F-BF.A.2` Translate between recursive and explicit sequence rules | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution` | Leaf view `sequence-convert-rule` | Convert the supplied rule and preserve indexing in the resulting expression or recurrence. |
| `F-BF.B.3` Identify the graph effect of an input or output change | `Scope.GraphicalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Interpretation` | Leaf view `function-transformation-effect` | Interpret the new graph by relating points to the specific change in the written rule. |
| `F-BF.B.3` Recover the transformation parameter from graphs | `Scope.GraphicalAlgebraicRepresentation`, `Ability.ProcedureInversion` | Leaf view `function-transformation-parameter` | Read the two curves and work backward to determine the signed parameter. |
| `F-BF.B.3` Investigate transformation cases and illustrate an explanation using technology | `Scope.GraphicalAlgebraicRepresentation`, `Scope.DigitalGraphingTool`, `Ability.InductiveReasoning`, `Ability.VisualArticulation` | Leaf view `function-transform-case-investigation` | Record several chosen settings in a labeled graphing tool, annotate corresponding plotted features, and infer a pattern from the results. |
| `F-BF.B.3` Recognize even and odd functions in graphical and algebraic form | `Ability.ConceptClassification`, `Scope.GraphicalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation` | Leaf view `function-parity-classification` | Classify from the displayed curve or the algebraic identity. Use the requested representation in the explanation. |
| `F-BF.B.4a` Solve for the input of an invertible rule at a given output | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureInversion` | Leaf view `invertible-function-preimage` | Use the equation for the supplied output to recover its input. |
| `F-BF.B.4a` Write an expression for the inverse function | `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Leaf view `function-write-inverse` | Express the complete inverse as a rule of a new input variable. |
| `F-BF.B.4b` Verify a proposed inverse by composition | `Scope.SymbolicAlgebraicRepresentation`, `Ability.CorrectnessEvaluation` | Leaf view `function-verify-inverse` | Judge the inverse claim against both identity compositions on the correct sets. |
| `F-BF.B.4c` Read inverse values from a graph or table | `Ability.InformationExtraction`, `Scope.GraphicalAlgebraicRepresentation`, `Scope.TabularAlgebraicRepresentation` | Leaf view `function-read-inverse` | Locate a specified output on the graph or in the table and return the input paired with it. |
| `F-BF.B.4d` Restrict the domain to make a function invertible | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ConceptSpecification` | Leaf view `function-restrict-domain` | Produce an example of a domain restricted to a branch on which the rule is injective. |
| `F-BF.B.5` Explain why exponentials and logarithms undo one another | `Scope.SymbolicAlgebraicRepresentation`, `Ability.Interpretation` | Leaf view `explain-exponential-log-inverse` | Explain both directions of the equivalence between the displayed exponential and logarithmic forms. |
| `F-BF.B.5` Solve problems using the exponential–logarithmic inverse relationship | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution` | Leaf view `solve-exponential-log-inverse` | Use inverse operations to solve a problem and check the value in its original form. |

#### Expected Active Matches

No active generator/view pairs are expected to be added or removed. Matching the proposed label conjunctions against the production catalogs returned no pairs. Each implementation TODO must have no genuine production path until its reviewed implementation supplies the evidence above.

#### Matching-Diff Review

1. Inspect `algebra-covariation#algebra-dependent-equation-model` and the existing signed-affine model tasks. Their payloads constrain the family to affine laws. The F-BF contextual tasks elicit a rule or procedure across a broader class of input-output situations.
2. Check the elementary arithmetic-pattern and coordinate-pattern views. Continuing a pattern or plotting values supplies neither a recurrence with initial data nor a general term indexed by n.
3. Check `function-graphs`, `function-correspondences`, and `paired-function-relations`. Reading coordinates, classifying single-output correspondences or comparing rates does not elicit a transformation parameter, parity identity, composition, or inverse.
4. Verify the per-target matching diff after authoring. Any current-production pair on a proposed TODO requires checking precisely which mathematical and learner-action capabilities admitted it.

#### Distinctness Review

- Writing a recurrence from given sequence data and deriving it from a context are adjacent. The latter requires a quantitative model built from the situation. Converting a supplied formula or recurrence adds the condition that the new form describes the same indexed function.
- `8.F.B.4` contextual affine models and `F-LE.A.2` construction from observed representations overlap with the general explicit-rule and sequence tasks. Their complete domains, given information or required responses differ. F-BF.B.5 also reaches the use of logarithms in `F-LE.A.4`. That leaf prescribes a specific exponential model and separately requires tool-assisted logarithm evaluation.
- The transformation-effect and technology-investigation tasks both interpret a plotted change. The latter requires an illustrated generalization from chosen cases. The construction and verification of inverses also share mathematics, while their response evidence differs.
- These predictions guide the Pass 2 review of `target-distinctness.md`. Review identical, contained, overlapping and one-label-adjacent definitions across the whole CCSS module.

## Open Questions

None.
