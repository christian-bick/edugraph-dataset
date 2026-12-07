# CCSS High School F-TF Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 10 of its suggested order.

## Source Scope

The source is the Trigonometric Functions domain in `public/coverage/ccss-tree.json`. The proposed target file is `src/spec/ccss/highschool-f-tf.ts`.

| Leaf | Source quotation |
|---|---|
| `F-TF.A.1` | “Understand radian measure of an angle as the length of the arc on the unit circle subtended by the angle.” |
| `F-TF.A.2` | “Explain how the unit circle in the coordinate plane enables the extension of trigonometric functions to all real numbers, interpreted as radian measures of angles traversed counterclockwise around the unit circle.” |
| `F-TF.A.3` | “Use special triangles to determine geometrically the values of sine, cosine, tangent for π/3, π/4 and π/6, and use the unit circle to express the values of sine, cosines, and tangent for π–x, π+x, and 2π–x in terms of their values for x, where x is any real number.” |
| `F-TF.A.4` | “Use the unit circle to explain symmetry (odd and even) and periodicity of trigonometric functions.” |
| `F-TF.B.5` | “Choose trigonometric functions to model periodic phenomena with specified amplitude, frequency, and midline.” |
| `F-TF.B.6` | “Understand that restricting a trigonometric function to a domain on which it is always increasing or always decreasing allows its inverse to be constructed.” |
| `F-TF.B.7` | “Use inverse functions to solve trigonometric equations that arise in modeling contexts; evaluate the solutions using technology, and interpret them in terms of the context.” |
| `F-TF.C.8` | “Prove the Pythagorean identity sin^(2)(θ) + cos^(2)(θ) = 1 and use it to find sin(θ), cos(θ),or tan(θ) given sin(θ), cos(θ), or tan(θ) and the quadrant of the angle.” |
| `F-TF.C.9` | “Prove the addition and subtraction formulas for sine, cosine, and tangent and use them to solve problems.” |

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

A bare module id means reuse, △ means expand and ＋ means new. Proposed new module ids identify the expected owner of each capability. A module id followed by an owner in parentheses, such as `invertible-function-relations` (O7, F-BF), is created or expanded by the named plan under that decision of the [consolidated plan](ccss-highschool.md). This plan consumes it and waits for the owning plan.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `F-TF.A.1` Interpret an angle’s radian measure as unit-circle arc length | `Area.Angle`, `Area.Arc`, `Area.Circle`, `Scope.RadianScale`, `Ability.Interpretation` | A unit radius, two rays, a marked arc with a length, and a request to explain why its numerical length gives the angle in radians. | `unit-circle-trigonometry` | ＋ `unit-circle-relations` | ＋ `unit-circle-radian-interpretation` |
| `F-TF.A.2` Extend right-triangle definitions to oriented real inputs | `Area.Circle`, `Area.Rotation`, `Area.FunctionDomain`, `Scope.CartesianCoordinateSystem`, `Scope.RadianScale`, `Ability.ConceptGeneralization`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Start at (1, 0), mark directed travel (including a negative or multi-turn input), and ask how the endpoint defines the selected function beyond acute angles. For tangent the learner must identify the excluded endpoints. | `unit-circle-trigonometry` | ＋ `unit-circle-relations` | ＋ `unit-circle-extension-explanation` |
| `F-TF.A.3` Derive exact values from special triangles | `Area.RightTriangle`, `Scope.RadianScale`, `Ability.ConceptDerivation`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Derive the requested exact ratio from a drawn 45–45–90 or 30–60–90 triangle, with the angle marked π/4, π/3, or π/6. The derivation must use the geometry of the triangle. | `special-triangle-trigonometry` | `right-triangle-ratio-relations` (O10, G-SRT) | ＋ `special-triangle-value-derivation` |
| `F-TF.A.3` Express transformed-angle values on the unit circle | `Area.Circle`, `Area.TrigonometricIdentities`, `Scope.CartesianCoordinateSystem`, `Scope.RadianScale`, `Ability.LogicalInference`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`)<br>Independently vary by (`Area.Reflection`) or (`Area.Rotation`) | Relate the point at x to the point at π−x, π+x, or 2π−x. Use the resulting signed coordinates to express the requested value in terms of its value at x, retaining tangent’s exclusions. | `unit-circle-trigonometry` | ＋ `unit-circle-relations` | ＋ `unit-circle-angle-reduction` |
| `F-TF.A.4` Explain odd or even symmetry from the unit circle | `Area.Circle`, `Scope.CartesianCoordinateSystem`, `Scope.RadianScale`, `Ability.DeductiveReasoning`<br>Vary by (`Area.Sine` + `Area.OddFunctionSymmetry`) or (`Area.Cosine` + `Area.EvenFunctionSymmetry`) or (`Area.Tangent` + `Area.OddFunctionSymmetry`) | Show terminal points for x and −x and ask for the parity relation and the coordinate argument that holds across the function’s domain. | `unit-circle-trigonometry` | ＋ `unit-circle-relations` | ＋ `unit-circle-property-explanation` |
| `F-TF.A.4` Explain periodicity from the unit circle | `Area.Circle`, `Area.FunctionPeriodicity`, `Scope.CartesianCoordinateSystem`, `Scope.RadianScale`, `Ability.DeductiveReasoning`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Show a variable input and its shifted terminal point. Explain why a full turn preserves sine or cosine, or why a half turn preserves the tangent quotient wherever it is defined. | `unit-circle-trigonometry` | ＋ `unit-circle-relations` | ＋ `unit-circle-property-explanation` |
| `F-TF.B.5` Choose a periodic model from amplitude, frequency and midline | `Area.AlgebraicModeling`, `Area.OscillationParameters`, `Area.FunctionPeriodicity`, `Ability.Formalization`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) | Give a periodic situation, amplitude, cycles per time unit and midline. Ask for a suitable sine or cosine model with parameters fixed by those quantities. Supply phase information if the answer must be unique. | `periodic-trigonometric-models` | ＋ `sinusoidal-model-relations` | ＋ `sinusoidal-model-selection` |
| `F-TF.B.6` Explain how a monotone domain yields an inverse branch | `Area.FunctionDomain`, `Area.FunctionMonotonicity`, `Area.FunctionInversion`, `Ability.ConceptDerivation`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Exhibit repeated outputs on the unrestricted domain. Require a strictly monotone branch, its range, and an explanation of how exchanging inputs and outputs on the branch gives a function. | `trigonometric-inverse-branches` | `invertible-function-relations` (O7, F-BF) | ＋ `trigonometric-inverse-construction` |
| `F-TF.B.7` Solve a contextual trigonometric equation with an inverse | `Area.FunctionInversion`, `Area.EquationSolving`, `Ability.ProcedureExecution`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Supply a model, units and a feasible input interval. Ask for every solution on that interval using the relevant inverse, including other branches and periods where applicable. | `contextual-trigonometric-equations` | ＋ `trigonometric-model-equations` | ＋ `trigonometric-equation-solving` |
| `F-TF.B.7` Numerically evaluate inverse-trig solutions with technology | `Area.FunctionInversion`, `Area.NumericApproximation`, `Scope.NumericalCalculator`, `Ability.ProcedureExecution`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Provide an unevaluated contextual solution. Require the calculator expression, angle mode and rounded output at a stated precision. Preserve any branch or unit conversion in the expression. | `contextual-trigonometric-equations` | ＋ `trigonometric-model-equations` | `calculator-expression-evaluation` (F-LE) |
| `F-TF.B.7` Interpret solutions in the model’s context | `Area.FunctionDomain`, `Area.SolutionSet`, `Ability.ResultInterpretation`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Supply the equation, candidate solution values and the modeled interval. Ask what the feasible values mean for the named quantity or events, including units and an explanation for discarded candidates. | `contextual-trigonometric-equations` | ＋ `trigonometric-model-equations` | ＋ `trigonometric-solution-interpretation` |
| `F-TF.C.8` Prove the Pythagorean trigonometric identity | `Area.PythagoreanTrigonometricIdentity`, `Area.PythagoreanTheorem`, `Area.Circle`, `Scope.CartesianCoordinateSystem`, `Scope.DirectProof`, `Ability.DeductiveReasoning` | Mark the terminal point (cos θ, sin θ) for an arbitrary angle on the unit circle. Use its coordinates and the Pythagorean theorem to deduce cos² θ + sin² θ = 1. A labeled diagram and valid equations can establish the deduction. Check axis endpoints directly to cover every real θ. | `trigonometric-identities` | ＋ `trigonometric-identity-relations` | ＋ `trigonometric-identity-proof` |
| `F-TF.C.8` Recover another trigonometric value from a value and quadrant | `Area.PythagoreanTrigonometricIdentity`, `Area.Quadrants`, `Area.Sine`, `Area.Cosine`, `Ability.ProcedureExecution`<br>Vary by (no additional label) or (`Area.Tangent`) | Supply one exact ratio and a quadrant. Require another value using the identity and the sign implied by the quadrant. Include tan θ = sin θ / cos θ when it is given or requested. | `trigonometric-identities` | ＋ `trigonometric-identity-relations` | ＋ `trigonometric-identity-application` |
| `F-TF.C.9` Prove the addition and subtraction identities | `Area.TrigonometricAngleAdditionIdentities`, `Scope.DirectProof`, `Ability.DeductiveReasoning`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Derive the selected sum or difference identity for arbitrary admissible angles. A chain of symbolic identities can give the complete proof. For tangent, retain the definedness conditions on the input ratios and result throughout. | `trigonometric-identities` | ＋ `trigonometric-identity-relations` | ＋ `trigonometric-identity-proof` |
| `F-TF.C.9` Solve problems with addition and subtraction identities | `Area.TrigonometricAngleAdditionIdentities`, `Ability.ProcedureExecution`<br>Vary by (`Area.Sine`) or (`Area.Cosine`) or (`Area.Tangent`) | Give individual angle information or exact component values and ask for an unknown using the sum or difference formula. Show the substitution, signs and any tangent restrictions. | `trigonometric-identities` | ＋ `trigonometric-identity-relations` | ＋ `trigonometric-identity-application` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 15 | 42 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Angles and functions.** The pinned `edugraph-ts` v0.39.0 defines `Scope.RadianScale` by arc length divided by radius. At unit radius that number equals the arc length. `Area.Sine` and `Area.Cosine` explicitly relate both right-triangle ratios and unit-circle coordinates. `Area.Tangent` defines their quotient with the cosine-zero exclusions. These eligible descriptors express the distinction needed by each task when paired with its geometry and learner action.
2. **Symmetry and repetition.** `Area.EvenFunctionSymmetry` applies to cosine. `Area.OddFunctionSymmetry` applies to sine and tangent. `Area.FunctionPeriodicity` covers the repeating shift and its reciprocal frequency, and `Area.OscillationParameters` covers the midline and amplitude of the bounded oscillation. A tangent graph has poles and cannot supply the specified bounded model for F-TF.B.5.
3. **Inverses and identities.** `Area.FunctionInversion` includes restricting a domain to obtain a one-to-one function. The specific identities in F-TF.C are eligible Areas. F-TF.A.3 uses the more general `Area.TrigonometricIdentities` alongside actual coordinate reflections and half-turn rotations. The complementary-angle identities in the catalog concern π/2−x, a different relationship.
4. **Technology evidence.** The calculator in F-TF.B.7 has an observable input, angular mode, precision and result on a worksheet or captured display. A learner can evaluate and interpret the result from a static question and solution. The grade 8 calculator-notation target follows the same distinction between what the display says and what a result means. The standard names technology, so `Scope.NumericalCalculator` stays, and only on the evaluation definition (C6). Solving with the inverse and interpreting the solutions carry no tool Scope.
5. **Proof profile.** The C.8 coordinate argument and the C.9 identity derivations use `Scope.DirectProof` and `Ability.DeductiveReasoning` (C1). The proof can be complete in symbols, with a labeled unit-circle diagram where appropriate. F-TF.A.4 asks learners to explain a property of the unit circle and keeps `Ability.DeductiveReasoning` without specifying a proof method. Applications of the identities use `Ability.ProcedureExecution`.
6. **Interpretation.** F-TF.A.1 states the meaning of a given measure and keeps `Ability.Interpretation`. The last F-TF.B.7 definition states what the produced solutions mean for the modeled question and keeps `Ability.ResultInterpretation` (C2).

### Implementation Design Decisions

Use `addLabels` for the shared claims in each row. Each variant line is one call to `applyLabelVariants`. Keep the parity function/property pair together in each alternative. The two reflection axes within the transformed-angle competency and the sign in an addition/difference formula vary inside their respective mathematical payloads. Function inputs and angle constants can vary without introducing a target label for every value. Each package owns the union of the generator and view roles assigned to it above, except for the modules it consumes from another plan.

Three payloads and one view are shared with other plans. The special-triangle derivation consumes `right-triangle-ratio-relations` (O10, G-SRT) with a profile for the 45–45–90 and 30–60–90 triangles and angle marks in radians. The inverse-branch explanation consumes `invertible-function-relations` (O7, F-BF) with a trigonometric profile. `sinusoidal-model-relations` is owned here (O6), and F-IF.C.7e consumes it for graphing. The calculator evaluation uses `calculator-expression-evaluation`, which the F-LE plan creates for F-LE.A.4. One leaf view serves each task and response format (C5). `unit-circle-property-explanation` takes the parity and the periodicity explanation. `trigonometric-identity-proof` takes both proofs. `trigonometric-identity-application` takes the value recovery and the problems with the addition formulas.

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| `unit-circle-trigonometry` | `Area.Angle`, `Area.Arc`, `Area.Circle`, `Scope.RadianScale`, `Area.Rotation`, `Area.FunctionDomain`, `Scope.CartesianCoordinateSystem`, `Area.Sine`, `Area.Cosine`, `Area.Tangent`, `Area.TrigonometricIdentities`, `Area.Reflection`, `Area.OddFunctionSymmetry`, `Area.EvenFunctionSymmetry`, `Area.FunctionPeriodicity` | `unit-circle-relations` (generator) | Directed angle, oriented arc, unit radius, coordinate pair and transformed terminal points. Profiles encode parity, period and domains. The radius and arc give the radian value directly. |
| `special-triangle-trigonometry` | `Area.RightTriangle`, `Scope.RadianScale`, `Area.Sine`, `Area.Cosine`, `Area.Tangent` | `right-triangle-ratio-relations` (generator; O10, G-SRT) | The special-angle profile supplies exact lengths or a construction that determines them, a distinguished acute angle in radians, and the side ratio for the selected function. |
| `periodic-trigonometric-models` | `Area.AlgebraicModeling`, `Area.OscillationParameters`, `Area.FunctionPeriodicity`, `Area.Sine`, `Area.Cosine` | `sinusoidal-model-relations` (generator; O6, owned here) | A context with time and output units, extrema or midline and amplitude, cycle frequency and compatible symbolic model parameters. F-IF.C.7e consumes this generator for graphing. |
| `trigonometric-inverse-branches` | `Area.FunctionDomain`, `Area.FunctionMonotonicity`, `Area.FunctionInversion`, `Area.Sine`, `Area.Cosine`, `Area.Tangent` | `invertible-function-relations` (generator; O7, F-BF) | The trigonometric profile supplies a function, admissible interval, monotonic direction, range and reversed input/output relation. |
| `contextual-trigonometric-equations` | `Area.FunctionInversion`, `Area.EquationSolving`, `Area.Sine`, `Area.Cosine`, `Area.Tangent`, `Area.NumericApproximation`, `Area.FunctionDomain`, `Area.SolutionSet` | `trigonometric-model-equations` (generator) | Context, given model, angle unit, admissible input interval, exact inverse expressions with branches, numerical approximations and feasible values. |
| `trigonometric-identities` | `Area.PythagoreanTrigonometricIdentity`, `Area.PythagoreanTheorem`, `Area.Circle`, `Scope.CartesianCoordinateSystem`, `Area.Quadrants`, `Area.Sine`, `Area.Cosine`, `Area.Tangent`, `Area.TrigonometricAngleAdditionIdentities` | `trigonometric-identity-relations` (generator) | A general identity with its domain and geometric or algebraic premises, or a numerical application carrying its quadrant/sign or component angles and exact values. |
| `unit-circle-trigonometry` | `Ability.Interpretation` | `unit-circle-radian-interpretation` (leaf view) | Explain the numerical equality between arc length and radian measure. |
| `unit-circle-trigonometry` | `Ability.ConceptGeneralization` | `unit-circle-extension-explanation` (leaf view) | Generalize the definition using an arbitrary real rotation and state where the requested coordinate or quotient is defined. |
| `special-triangle-trigonometry` | `Ability.ConceptDerivation` | `special-triangle-value-derivation` (leaf view) | Derive the exact value from side relationships with the angle marked. |
| `unit-circle-trigonometry` | `Ability.LogicalInference` | `unit-circle-angle-reduction` (leaf view) | Infer the signed transformed value from the paired terminal points. |
| `unit-circle-trigonometry` | `Ability.DeductiveReasoning` | `unit-circle-property-explanation` (leaf view) | Justify the odd/even equation or a repeating shift for a variable input. |
| `periodic-trigonometric-models` | `Ability.Formalization` | `sinusoidal-model-selection` (leaf view) | Translate physical specifications into a selected symbolic model and identify its parameters. |
| `trigonometric-inverse-branches` | `Ability.ConceptDerivation` | `trigonometric-inverse-construction` (leaf view) | Derive a single-valued inverse by choosing and explaining a restricted domain. |
| `contextual-trigonometric-equations` | `Ability.ProcedureExecution` | `trigonometric-equation-solving` (leaf view) | Solve the model equation using an inverse and list every admissible solution. |
| `contextual-trigonometric-equations` | `Ability.ProcedureExecution`, `Scope.NumericalCalculator` | `calculator-expression-evaluation` (leaf view; F-LE) | Present a calculator entry and angle mode and require numerical execution at the stated precision. |
| `contextual-trigonometric-equations` | `Ability.ResultInterpretation` | `trigonometric-solution-interpretation` (leaf view) | Explain what feasible solution values represent in context, with units. |
| `trigonometric-identities` | `Scope.DirectProof`, `Ability.DeductiveReasoning` | `trigonometric-identity-proof` (leaf view) | Require a direct derivation that establishes the identity for arbitrary arguments on its domain. Accept a complete symbolic argument and any labeled coordinate diagram it uses. |
| `trigonometric-identities` | `Ability.ProcedureExecution` | `trigonometric-identity-application` (leaf view) | Compute an unknown exact ratio and select its sign from the quadrant, or calculate the requested result using a sum or difference identity. |

Each mathematical claim listed for a generator applies only on the matching profile in the disposition table. The calculator display and the task of evaluating its expression belong to the same view, `calculator-expression-evaluation`, which also serves F-LE.A.4. Leaf views own the observable learner action throughout (`SPEC-V5`, `SPEC-V6`, `TSPEC-13`).

#### Expected Active Matches

The production matcher returned no generator/view pairs for the proposed F-TF combinations. The expected active-pair delta is +0/−0. The proof labels added in this revision were not probed again. The proposed and consumed modules would supply the missing evidence.

#### Matching-Diff Review

1. Check that `angle-arc-fraction#geometry-angle-concepts` continues to ask about fractions of a full turn in degrees. Its payload cannot represent the measured arc at unit radius or an oriented radian input.
2. Check that `function-graphs` and `paired-function-relations` still cover their current affine, quadratic or piecewise properties. A monotonicity task alone cannot construct an inverse trigonometric branch.
3. Keep the existing Pythagorean theorem proof and leg-length tasks in their current matches. Their payloads establish triangle facts. F-TF.C.8 requires a trigonometric identity and, for the recovery task, the quadrant and resulting sign.
4. Confirm the full F-TF additions appear under implementation TODOs with unchanged active pairs in the matching report.
5. Check the consumed modules after their owning plans land: `right-triangle-ratio-relations` (O10, G-SRT), `invertible-function-relations` (O7, F-BF) and `calculator-expression-evaluation` (F-LE). Each F-TF definition must match only through its own profile. The pairs of G-SRT.C.6 to C.8, F-BF.B.4 and F-LE.A.4 must stay unchanged.
6. Check that `arc-sector-measures#radian-definition` of G-C.B.5, which lands in step 8, does not admit F-TF.A.1. The G-C definition carries `Area.ArcSectorProportionality` and `Ability.ConceptDerivation`. F-TF.A.1 carries `Area.Angle`, `Area.Arc`, `Area.Circle` and `Ability.Interpretation`.

#### Distinctness Review

- Degree-based arc recognition in grade 4 and radian interpretation in F-TF.A.1 both involve a circle. Only the latter establishes the numerical arc-length equality. G-C.B.5 defines the radian measure as the constant of proportionality between arc length and radius. Both use `Scope.RadianScale`, F-TF.A.1 reads the measure at unit radius, and the two share no module. F-TF.A.3 derives signed values under particular angle changes. Its special-triangle definition shares the generator of G-SRT.C.6 to C.8 (O10) and differs in the radian marks and the derivation of exact values. F-TF.A.4 separately explains a parity equation or a period for the entire domain.
- F-TF.B.5 selects a contextual sinusoid. F-IF.C.7e graphs given trigonometric functions from the same generator (O6). F-TF.B.6 explains a monotone branch of a trigonometric function. F-BF.B.4d constructs an invertible function by restricting a broader class of non-invertible functions on the same generator (O7). These tasks have different domains or learner actions.
- In F-TF.B.7 obtaining all exact solutions, evaluating an inverse expression on a calculator and interpreting a contextual result elicit different evidence. The calculator evaluation shares its view with F-LE.A.4 and differs in its Areas. In F-TF.C a proof must cover arbitrary permitted angles, while an application can use the identity at specified inputs. The proof profile (C1) separates the two by `Scope.DirectProof` and `Ability.DeductiveReasoning`. Shared symbols or shared payload families do not imply equivalence under `TSPEC-8`.
- Review identical, contained, overlapping and one-label-adjacent definitions in `target-distinctness.md` during Pass 2. Those findings require inspection alongside these predictions.

## Open Questions

None.
