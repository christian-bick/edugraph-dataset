# CCSS High School N-VM Target-Spec Plan

## Source Scope

The tracked CCSS High School N-VM subtree maps to `src/spec/ccss/highschool-n-vm.ts`. Where a numbered standard has lettered children, the quotation and disposition use the child ID.

| Leaf | Source quotation |
|---|---|
| `N-VM.A.1` | “Recognize vector quantities as having both magnitude and direction. Represent vector quantities by directed line segments, and use appropriate symbols for vectors and their magnitudes (e.g., v, \|v\|, \|\|v\|\|, v).” |
| `N-VM.A.2` | “Find the components of a vector by subtracting the coordinates of an initial point from the coordinates of a terminal point.” |
| `N-VM.A.3` | “Solve problems involving velocity and other quantities that can be represented by vectors.” |
| `N-VM.B.4a` | “Add vectors end-to-end, component-wise, and by the parallelogram rule. Understand that the magnitude of a sum of two vectors is typically not the sum of the magnitudes.” |
| `N-VM.B.4b` | “Given two vectors in magnitude and direction form, determine the magnitude and direction of their sum.” |
| `N-VM.B.4c` | “Understand vector subtraction v – w as v + (–w), where –w is the additive inverse of w, with the same magnitude as w and pointing in the opposite direction. Represent vector subtraction graphically by connecting the tips in the appropriate order, and perform vector subtraction component-wise.” |
| `N-VM.B.5a` | “Represent scalar multiplication graphically by scaling vectors and possibly reversing their direction; perform scalar multiplication component-wise, e.g., as c(v_(x), v_(y)) = (cv_(x), cv_(y)).” |
| `N-VM.B.5b` | “Compute the magnitude of a scalar multiple cv using \|\|cv\|\| = \|c\|v. Compute the direction of cv knowing that when \|c\|v ≠0, the direction of cv is either along v (for c > 0) or against v (for c < 0).” |
| `N-VM.C.6` | “Use matrices to represent and manipulate data, e.g., to represent payoffs or incidence relationships in a network.” |
| `N-VM.C.7` | “Multiply matrices by scalars to produce new matrices, e.g., as when all of the payoffs in a game are doubled.” |
| `N-VM.C.8` | “Add, subtract, and multiply matrices of appropriate dimensions.” |
| `N-VM.C.9` | “Understand that, unlike multiplication of numbers, matrix multiplication for square matrices is not a commutative operation, but still satisfies the associative and distributive properties.” |
| `N-VM.C.10` | “Understand that the zero and identity matrices play a role in matrix addition and multiplication similar to the role of 0 and 1 in the real numbers. The determinant of a square matrix is nonzero if and only if the matrix has a multiplicative inverse.” |
| `N-VM.C.11` | “Multiply a vector (regarded as a matrix with one column) by a matrix of suitable dimensions to produce another vector. Work with matrices as transformations of vectors.” |
| `N-VM.C.12` | “Work with 2 × 2 matrices as a transformations of the plane, and interpret the absolute value of the determinant in terms of area.” |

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

A bare module ID means reuse, △ means expand and ＋ means new. Each proposed prefix starts with the exact source leaf ID. Each row uses one `DatasetPermutationBuilder().addLabels(...)` with its listed conjunction. The shared implementation ID groups related work for delivery. Module names are provisional.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `N-VM.A.1-recognize-vector` — Recognize a vector quantity | `Area.Vector`, `Ability.ConceptClassification` | Classify quantities from descriptions such as speed alone versus speed in a specified direction. Justify the choice using magnitude and direction. | `vector-quantities-and-notation` | ＋ `geometric-vector-quantities` | ＋ `vector-quantity-classify` |
| `N-VM.A.1-draw-directed-segment` — Draw a vector as a directed segment | `Area.Vector`, `Ability.VisualArticulation` | Given a length, scale and orientation, draw an arrow whose length and arrowhead encode the quantity. Equivalent placements are valid for a free vector. | `vector-quantities-and-notation` | ＋ `geometric-vector-quantities` | ＋ `vector-directed-segment-draw` |
| `N-VM.A.1-write-vector-symbols` — Use symbols for a vector and its magnitude | `Area.VectorNotation`, `Ability.Formalization` | Label the indicated directed quantity and its scalar length with distinct conventional symbols, such as **v** and ‖**v**‖. | `vector-quantities-and-notation` | ＋ `geometric-vector-quantities` | ＋ `vector-symbol-write` |
| `N-VM.A.2-components-from-endpoints` — Obtain components from ordered endpoints | `Area.VectorComponents`, `Area.Subtraction`, `Ability.ProcedureExecution` | Given initial and terminal coordinates in a common frame, subtract initial from terminal in each coordinate and give the ordered components. | `vector-quantities-and-notation` | ＋ `geometric-vector-quantities` | ＋ `displacement-components-compute` |
| `N-VM.A.3-solve-vector-context` — Solve a problem about directed physical quantities | `Area.AlgebraicModeling`, `Area.Vector`, `Ability.Formalization`, `Ability.ProcedureExecution` | From a situation involving velocities or other directed quantities, choose relevant vectors, write their relationship, solve it, and give the contextual result with units and direction. | `vector-quantity-modeling` | ＋ `applied-vector-quantities` | ＋ `applied-vector-model-solve` |
| `N-VM.B.4a-add-head-to-tail` — Construct a head-to-tail vector sum | `Area.GeometricVectorCombination`, `Area.Translation`, `Ability.VisualArticulation` | Translate the second arrow so its tail meets the first tip, preserve its direction and length, and draw the resultant from the first tail to the final tip. | `geometric-vector-combinations` | ＋ `geometric-vector-pair` | ＋ `vector-head-to-tail-sum-draw` |
| `N-VM.B.4a-add-parallelogram` — Construct a sum by the parallelogram rule | `Area.GeometricVectorCombination`, `Area.Parallelogram`, `Ability.VisualArticulation` | From common-tail addends, construct the translated opposite sides and mark the diagonal from their common tail as the resultant. | `geometric-vector-combinations` | ＋ `geometric-vector-pair` | ＋ `vector-parallelogram-sum-draw` |
| `N-VM.B.4a-compare-sum-magnitudes` — Explain why resultant lengths generally do not add | `Area.GeometricVectorCombination`, `Area.VectorMagnitude`, `Ability.ConceptGeneralization` | Compare several arrow pairs with their resultants and lengths. State the general limitation and distinguish same-direction equality from a strict inequality for a bent path. | `geometric-vector-combinations` | ＋ `geometric-vector-pair` | ＋ `vector-sum-length-generalize` |
| `N-VM.B.4a-add-components` — Add vectors component-wise | `Area.VectorComponents`, `Area.EntrywiseCombination`, `Area.Addition`, `Ability.ProcedureExecution` | For vectors in the same basis, add the scalar entries in corresponding positions and return the resulting vector. | `entrywise-vector-arithmetic` | ＋ `coordinate-vector-pair` | ＋ `vector-entrywise-compute` |
| `N-VM.B.4b-polar-resultant` — Determine resultant magnitude and direction from polar data | `Area.GeometricVectorCombination`, `Area.VectorMagnitude`, `Area.VectorDirection`, `Ability.ProcedureExecution` | Give magnitudes and angles relative to a stated reference direction. Build a sum diagram and determine both its length and its direction in the correct quadrant. | `geometric-vector-combinations` | ＋ `geometric-vector-pair` | ＋ `vector-polar-resultant-compute` |
| `N-VM.B.4c-subtract-add-inverse` — Explain subtraction by adding the opposite vector | `Area.GeometricVectorCombination`, `Area.InverseElement`, `Ability.ProcedureUnderstanding` | Establish that w and −w have equal lengths and opposite directions and add to zero. Use this inverse relation to explain v − w = v + (−w). | `geometric-vector-combinations` | ＋ `geometric-vector-pair` | ＋ `vector-subtraction-inverse-explain` |
| `N-VM.B.4c-draw-vector-difference` — Construct an ordered tip-to-tip vector difference | `Area.GeometricVectorCombination`, `Area.Difference`, `Ability.VisualArticulation` | Place v and w at a common tail. Draw v − w from the tip of w to the tip of v and label the endpoints or arrowhead so order is visible. | `geometric-vector-combinations` | ＋ `geometric-vector-pair` | ＋ `vector-difference-draw` |
| `N-VM.B.4c-subtract-components` — Subtract vectors component-wise | `Area.VectorComponents`, `Area.EntrywiseCombination`, `Area.Subtraction`, `Ability.ProcedureExecution` | For an ordered difference of coordinate vectors, subtract matching scalars in the stated order and return the resulting vector. | `entrywise-vector-arithmetic` | ＋ `coordinate-vector-pair` | ＋ `vector-entrywise-compute` |
| `N-VM.B.5a-draw-scaled-vector` — Represent scalar multiplication geometrically | `Area.ScalarVectorMultiplication`, `Ability.VisualArticulation` | Given c and an arrow v, construct cv to scale. A negative multiplier reverses orientation and zero yields the zero vector. | `vector-scalar-action` | ＋ `vector-scalar-multiple` | ＋ `scaled-vector-draw` |
| `N-VM.B.5a-scale-components` — Multiply each vector component by a scalar | `Area.ScalarVectorMultiplication`, `Area.VectorComponents`, `Ability.ProcedureExecution` | Display c and a vector in a fixed basis. Multiply each component by c and return the ordered component list. | `vector-scalar-action` | ＋ `vector-scalar-multiple` | ＋ `scaled-vector-components-compute` |
| `N-VM.B.5b-compute-scaled-magnitude` — Compute the magnitude after scalar multiplication | `Area.ScalarVectorMultiplication`, `Area.VectorMagnitude`, `Ability.ProcedureExecution` | Given c and ‖v‖, compute ‖cv‖ = abs(c)·‖v‖, including negative and zero multipliers. | `vector-scalar-action` | ＋ `vector-scalar-multiple` | ＋ `scaled-vector-magnitude-compute` |
| `N-VM.B.5b-determine-scaled-direction` — Determine direction after scalar multiplication | `Area.ScalarVectorMultiplication`, `Area.VectorDirection`, `Ability.ProcedureExecution` | Give the direction of a nonzero v and the value of c. Determine the direction of cv relative to that reference for both signs of c. | `vector-scalar-action` | ＋ `vector-scalar-multiple` | ＋ `scaled-vector-direction-determine` |
| `N-VM.C.6-encode-data-matrix` — Represent data with a matrix | `Area.MatrixStructure`, `Area.MatrixNotation`, `Ability.Formalization` | Turn payoffs, network incidences or other indexed records into a matrix. Supply the row and column keys and place each value at its correct index. | `matrix-data-models` | ＋ `matrix-indexed-data` | ＋ `matrix-data-encode` |
| `N-VM.C.6-manipulate-data-matrix` — Manipulate contextual data through its matrix | `Area.MatrixStructure`, `Area.MatrixNotation`, `Ability.ProcedureExecution` | Given a keyed matrix and a request about its records, update specified entries, select a submatrix or reorganize rows or columns. Preserve the correspondence between indices and their contextual meanings and interpret the updated data. | `matrix-data-models` | ＋ `matrix-indexed-data` | ＋ `matrix-data-update` |
| `N-VM.C.7-scale-matrix` — Multiply a matrix by a scalar | `Area.ScalarMatrixMultiplication`, `Ability.ProcedureExecution` | Given a scalar and a matrix, scale every entry and preserve the original dimensions. A payoff example displays the matrix before and after the change. | `scalar-matrix-action` | ＋ `matrix-scalar-multiple` | ＋ `scaled-matrix-compute` |
| `N-VM.C.8-add-matrices` — Add conformable matrices | `Area.EntrywiseCombination`, `Area.MatrixConformability`, `Area.Addition`, `Ability.ProcedureExecution` | Check matching row and column counts and add each pair of corresponding scalar entries. Give the complete result matrix. | `matrix-arithmetic` | ＋ `matrix-entrywise-pair` | ＋ `matrix-entrywise-compute` |
| `N-VM.C.8-subtract-matrices` — Subtract conformable matrices | `Area.EntrywiseCombination`, `Area.MatrixConformability`, `Area.Subtraction`, `Ability.ProcedureExecution` | Check equal shapes and subtract corresponding scalar entries in operand order. Give the complete result matrix. | `matrix-arithmetic` | ＋ `matrix-entrywise-pair` | ＋ `matrix-entrywise-compute` |
| `N-VM.C.8-multiply-matrices` — Multiply conformable matrices | `Area.RowColumnProduct`, `Area.MatrixConformability`, `Ability.ProcedureExecution` | Check inner dimensions, give the output shape and compute each entry from the corresponding row and column. Include rectangular products. | `matrix-arithmetic` | ＋ `matrix-product-pair` | ＋ `matrix-product-compute` |
| `N-VM.C.9-refute-commutativity` — Show that square matrix multiplication need not commute | `Area.RowColumnProduct`, `Area.OperationCommutativity`, `Scope.DisproofByCounterexample`, `Ability.DeductiveReasoning` | Produce or verify a same-size square-matrix counterexample. Compare AB with BA and identify a differing entry that refutes the universal claim. | `matrix-product-laws` | ＋ `matrix-product-laws` | ＋ `matrix-product-order-refute` |
| `N-VM.C.9-apply-associativity` — Explain associativity of square matrix products | `Area.MatrixOperationIdentities`, `Area.OperationAssociativity`, `Ability.ProcedureUnderstanding` | Regroup a product of conformable square matrices, preserving factor order. Explain why the two groupings give the same product. | `matrix-product-laws` | ＋ `matrix-product-laws` | ＋ `matrix-regrouping-explain` |
| `N-VM.C.9-apply-distributivity` — Explain distributivity of square matrix products | `Area.MatrixOperationIdentities`, `Area.OperationDistributivity`, `Ability.ProcedureUnderstanding` | Expand a product across a matrix sum on the indicated side and explain why like terms preserve the factor order. Exercise left and right distribution. | `matrix-product-laws` | ＋ `matrix-product-laws` | ＋ `matrix-distribution-explain` |
| `N-VM.C.10-zero-addition` — Explain the additive identity role of a zero matrix | `Area.MatrixOperationIdentities`, `Area.ZeroMatrix`, `Area.IdentityElement`, `Ability.Interpretation` | Relate A + O and O + A to the scalar zero identity, showing the same-shape zero matrix and resulting entries. | `matrix-neutral-and-zero-roles` | ＋ `matrix-special-elements` | ＋ `matrix-zero-addition-explain` |
| `N-VM.C.10-zero-product` — Explain the absorbing role of the zero matrix | `Area.ZeroMatrix`, `Area.RowColumnProduct`, `Ability.Interpretation` | Relate a conformable product AO or OA to multiplying a number by zero. Show the zero output with the dimensions determined by factor order. | `matrix-neutral-and-zero-roles` | ＋ `matrix-special-elements` | ＋ `matrix-zero-product-explain` |
| `N-VM.C.10-multiplicative-identity` — Explain the multiplicative identity role of an identity matrix | `Area.MatrixOperationIdentities`, `Area.IdentityMatrix`, `Area.IdentityElement`, `Ability.Interpretation` | Compare AI and IA with multiplication by one. Show the correctly sized identities for each side and explain why A is preserved. | `matrix-neutral-and-zero-roles` | ＋ `matrix-special-elements` | ＋ `matrix-identity-product-explain` |
| `N-VM.C.10-determinant-invertibility` — Relate invertibility to a nonzero determinant | `Area.MatrixDeterminant`, `Area.MatrixInverse`, `Ability.LogicalInference` | Use det(A) ≠ 0 iff A has an inverse to infer invertibility from a determinant and to infer determinant status from the existence or absence of an inverse. Include singular examples. | `matrix-invertibility` | ＋ `square-matrix-invertibility` | ＋ `matrix-invertibility-infer` |
| `N-VM.C.11-apply-matrix-column` — Multiply a matrix by a column vector | `Area.RowColumnProduct`, `Area.MatrixConformability`, `Area.VectorComponents`, `Ability.ProcedureExecution` | Display a compatible m × n matrix and n × 1 column. Compute all row products and express the m × 1 output as vector coordinates. | `matrix-linear-transformations` | ＋ `matrix-vector-map` | ＋ `matrix-column-image-compute` |
| `N-VM.C.11-interpret-vector-map` — Interpret a matrix as a transformation of vectors | `Area.MatrixRepresentationOfLinearMap`, `Area.VectorComponents`, `Ability.Interpretation` | Use the images of basis vectors encoded in the columns to explain the transformation of a supplied vector in those bases. | `matrix-linear-transformations` | ＋ `matrix-vector-map` | ＋ `matrix-vector-map-explain` |
| `N-VM.C.12-transform-plane` — Apply a two-dimensional matrix as a plane transformation | `Area.MatrixRepresentationOfLinearMap`, `Scope.TwoDimensional`, `Scope.CartesianCoordinateSystem`, `Ability.VisualArticulation` | Show axes and a 2 × 2 matrix. Map points or the vertices of a figure and draw the corresponding image in the plane, including non-isometric cases. | `matrix-linear-transformations` | ＋ `plane-matrix-map` | ＋ `matrix-plane-image-draw` |
| `N-VM.C.12-interpret-area-factor` — Interpret absolute determinant as a plane area factor | `Area.DeterminantScaling`, `Area.MatrixDeterminant`, `Scope.TwoDimensional`, `Ability.ResultInterpretation` | From a 2 × 2 matrix and a region, relate the image area to abs(det A) times the original area. Show negative determinants with nonnegative area factors and singular examples with collapsed area. | `matrix-linear-transformations` | ＋ `plane-matrix-map` | ＋ `matrix-plane-area-interpret` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 34 | 34 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Vector quantities and notation.** The pinned `edugraph-ts` v0.39.0 catalog has eligible Areas for the vector itself, notation, components, magnitude and direction. Classifying a physical quantity, drawing its arrow and writing its symbols are separately assessable. A quantity with magnitude zero represents the zero vector, whose direction is undefined. Reserve prompts requesting a particular direction for nonzero vectors and nonzero resultants.
2. **Vector operations.** `GeometricVectorCombination` covers both graphical addition constructions and ordered tip-to-tip subtraction. `EntrywiseCombination` applies to vectors in a common basis and matrices of equal shape. The scalar `Addition` and `Subtraction` claims in the entrywise definitions are witnessed by the component calculations. `VectorComponents` distinguishes component arithmetic from matrix conformability. The magnitude comparison is about the length of the resultant and the inputs. A same-direction example and a non-collinear example make the equality condition visible.
3. **Scalar multiples.** The quotation for N-VM.B.5b reproduces the tree’s damaged norm symbols. Use the mathematical relation ‖cv‖ = abs(c)·‖v‖ for all scalars. The direction question applies when c and v are nonzero. Positive c preserves direction, and negative c reverses it. These cases are obligations on generation. General numeric sign or zero labels could be satisfied by an unrelated component and would fail to identify the multiplier.
4. **Matrix operations and roles.** The catalog distinguishes entrywise combination, scalar action, ordered row–column products and the corresponding shape conditions. Abstract `OperationAssociativity`, `OperationDistributivity` and `OperationCommutativity` apply on a specified set. Preserve left and right ordering in the distributive identities. The commutativity claim under examination is false in general and needs square inputs of the same size with unequal products. The `ZeroMatrix` definition explicitly covers both its additive identity role and its absorbing role under multiplication.
5. **Matrices in context and geometry.** Encoding keyed data and changing it use `MatrixStructure` and `MatrixNotation`. A payoff matrix and an incidence matrix are examples of the same indexing task. Rectangular maps act between possibly different dimensions in N-VM.C.11. The plane and area questions in N-VM.C.12 require square maps of dimension two. Keep the geometric interpretation of abs(det A) distinct from the invertibility criterion.
6. **Eligibility and source coverage.** `isLabelEligible` on v0.39.0 accepts the proposed labels. `VectorArithmetic`, `MatrixAlgebra` and `MatrixArithmetic` are organizational. `Scope.VectorObjects` denotes vector graphics. The numbered B.4 and B.5 nodes organize the lettered leaves. For this plan, use each lettered source ID in the eventual `src/spec/ccss/highschool-n-vm.ts`. Static arrow diagrams, numeric matrices, contextual records and written explanations can all provide the source evidence.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| `vector-quantities-and-notation` | `Area.Vector`, `Area.VectorNotation`, `Area.VectorComponents`, `Area.Subtraction` | `geometric-vector-quantities` (generator) | An initial point, a terminal point and their displacement define a directed segment, its direction and its scalar length. Emitted quantities retain their scalar/vector type. The endpoints supply the coordinate differences. |
| `vector-quantity-modeling` | `Area.AlgebraicModeling`, `Area.Vector` | `applied-vector-quantities` (generator) | A coherent situation specifies directed quantities, a coordinate convention and their mathematical relationship. The learner needs that relationship to solve the problem. |
| `geometric-vector-combinations` | `Area.GeometricVectorCombination`, `Area.Translation`, `Area.Parallelogram`, `Area.VectorMagnitude`, `Area.VectorDirection`, `Area.InverseElement`, `Area.Difference` | `geometric-vector-pair` (generator) | Arrows, translated copies, a parallelogram, the ordered resultant, its length and its orientation supply the geometric witnesses. Opposite vectors sum to zero. A difference from common tails has the specified tip order. |
| `entrywise-vector-arithmetic` | `Area.VectorComponents`, `Area.EntrywiseCombination`, `Area.Addition`, `Area.Subtraction` | `coordinate-vector-pair` (generator) | The basis, ordered operands, entrywise scalar calculations and resulting ordered components are explicit. |
| `vector-scalar-action` | `Area.ScalarVectorMultiplication`, `Area.VectorComponents`, `Area.VectorMagnitude`, `Area.VectorDirection` | `vector-scalar-multiple` (generator) | The scalar, input vector and product jointly determine the components, length and directed geometry of the scaled vector. |
| `matrix-data-models` | `Area.MatrixStructure`, `Area.MatrixNotation` | `matrix-indexed-data` (generator) | Ordered row and column keys identify the scalar represented by each entry and connect changes of data to changes of matrix entries. |
| `scalar-matrix-action` | `Area.ScalarMatrixMultiplication` | `matrix-scalar-multiple` (generator) | A scalar acts on every entry of a matrix of fixed shape. |
| `matrix-arithmetic` | `Area.EntrywiseCombination`, `Area.MatrixConformability`, `Area.Addition`, `Area.Subtraction` | `matrix-entrywise-pair` (generator) | Operands have the same dimensions, and each result entry is computed by explicitly adding or subtracting the corresponding scalars. |
| `matrix-arithmetic` | `Area.RowColumnProduct`, `Area.MatrixConformability` | `matrix-product-pair` (generator) | Dimensions and row–column dot products determine all result entries. |
| `matrix-product-laws` | `Area.RowColumnProduct`, `Area.OperationCommutativity`, `Area.MatrixOperationIdentities`, `Area.OperationAssociativity`, `Area.OperationDistributivity` | `matrix-product-laws` (generator) | Conformable square factors support equalities under regrouping and distribution and a certified counterexample to commutativity. Use operands with AB ≠ BA whenever refuting universal commutativity. |
| `matrix-neutral-and-zero-roles` | `Area.MatrixOperationIdentities`, `Area.ZeroMatrix`, `Area.IdentityElement`, `Area.RowColumnProduct`, `Area.IdentityMatrix` | `matrix-special-elements` (generator) | The generated zero or identity matrix has the correct shape for the requested side, with a matching example of the rule. |
| `matrix-invertibility` | `Area.MatrixDeterminant`, `Area.MatrixInverse` | `square-matrix-invertibility` (generator) | The stated determinant and the existence or absence of a two-sided inverse agree. Integer or rational examples permit exact checking. |
| `matrix-linear-transformations` | `Area.RowColumnProduct`, `Area.MatrixConformability`, `Area.VectorComponents`, `Area.MatrixRepresentationOfLinearMap` | `matrix-vector-map` (generator) | Rows, columns, bases, a column input and its image demonstrate the conformable product and the basis-column interpretation. |
| `matrix-linear-transformations` | `Area.MatrixRepresentationOfLinearMap`, `Area.DeterminantScaling`, `Area.MatrixDeterminant` | `plane-matrix-map` (generator) | A square matrix acts on planar points or a region. The original and transformed areas obey the determinant scaling rule, including collapse to zero. |
| `matrix-linear-transformations` | `Scope.TwoDimensional` | `plane-matrix-map` (generator) | The input and output lie in a two-dimensional vector space and the matrix acts on the plane. |
| `matrix-linear-transformations` | `Scope.CartesianCoordinateSystem` | `matrix-plane-image-draw` (view) | The axes, origin and shared scales tie both figures to the same Cartesian frame. |
| `matrix-product-laws` | `Scope.DisproofByCounterexample` | `matrix-product-order-refute` (view) | The task asks the learner to use one admissible noncommuting pair to refute the claim about all square products. |
| `vector-quantities-and-notation` | `Ability.ConceptClassification` | `vector-quantity-classify` (leaf views) | Classify from the features that distinguish directed and scalar quantities. |
| `vector-quantities-and-notation`, `geometric-vector-combinations`, `vector-scalar-action`, `matrix-linear-transformations` | `Ability.VisualArticulation` | `vector-directed-segment-draw`, `vector-head-to-tail-sum-draw`, `vector-parallelogram-sum-draw`, `vector-difference-draw`, `scaled-vector-draw`, `matrix-plane-image-draw` (leaf views) | Construct the requested arrow, translated copy, diagonal or transformed figure on the supplied scale or grid. |
| `vector-quantities-and-notation`, `vector-quantity-modeling`, `matrix-data-models` | `Ability.Formalization` | `vector-symbol-write`, `applied-vector-model-solve`, `matrix-data-encode` (leaf views) | Write conventional vector/magnitude symbols, express the situation as a vector relationship, or encode keyed records as a matrix. |
| `vector-quantities-and-notation`, `vector-quantity-modeling`, `entrywise-vector-arithmetic`, `geometric-vector-combinations`, `vector-scalar-action`, `matrix-data-models`, `scalar-matrix-action`, `matrix-arithmetic`, `matrix-linear-transformations` | `Ability.ProcedureExecution` | `displacement-components-compute`, `applied-vector-model-solve`, `vector-entrywise-compute`, `vector-polar-resultant-compute`, `scaled-vector-components-compute`, `scaled-vector-magnitude-compute`, `scaled-vector-direction-determine`, `matrix-data-update`, `scaled-matrix-compute`, `matrix-entrywise-compute`, `matrix-product-compute`, `matrix-column-image-compute` (leaf views) | Calculate the requested scalar, vector or matrix, or perform the stated contextual update. The inputs, operand order, computation and result appear in the task and solution. |
| `geometric-vector-combinations` | `Ability.ConceptGeneralization` | `vector-sum-length-generalize` (leaf views) | Compare resultants across cases to state when ordinary addition of lengths succeeds or fails. |
| `geometric-vector-combinations`, `matrix-product-laws` | `Ability.ProcedureUnderstanding` | `vector-subtraction-inverse-explain`, `matrix-regrouping-explain`, `matrix-distribution-explain` (leaf views) | Explain the valid transformation and the condition or identity that preserves the result. |
| `matrix-product-laws` | `Ability.DeductiveReasoning` | `matrix-product-order-refute` (leaf views) | Exhibit an admissible counterexample and show how it refutes a universal matrix claim. |
| `matrix-neutral-and-zero-roles`, `matrix-linear-transformations` | `Ability.Interpretation` | `matrix-zero-addition-explain`, `matrix-zero-product-explain`, `matrix-identity-product-explain`, `matrix-vector-map-explain` (leaf views) | Explain a zero or identity role by relating matrix and scalar cases, or explain a vector image by relating basis components to columns. |
| `matrix-invertibility` | `Ability.LogicalInference` | `matrix-invertibility-infer` (leaf views) | Apply the two directions of the determinant criterion to infer a specific conclusion from a given premise. |
| `matrix-linear-transformations` | `Ability.ResultInterpretation` | `matrix-plane-area-interpret` (leaf views) | Explain how the absolute determinant relates a specified region’s before/after areas. |

Use invariant or schema capabilities on the named generators and leaf views. Keep action, unknown placement and requested justifications in the leaf views. The implementation rows identify the exact generator, view and claim conjunction for each target. Each applied-vector solution requires both writing the model and executing it. Each entrywise calculation shows the scalar operation that identifies the requested vector or matrix operation.

#### Expected Active Matches

None. Expected added and removed active pairs are both zero. Every implementation TODO should have no genuine production path before its delivery package is implemented.

#### Matching-Diff Review

1. Check that the existing `coordinate-system` producer and its views supply only coordinate-frame exercises. Their internal positive unit vectors do not expose a task about vector quantities. Coordinate or geometry targets from earlier grades should retain their previous matches.
2. Check that numerical operations on ordinary numbers, geometry modules’ internal transformation matrices, data tables, and visual arrow or shape helpers cannot realize the requested vector or matrix tasks. The positive capability conjunction and a compatible mathematical payload are both required.
3. Inspect the module-wide diff for moves of existing representatives when all approved high-school files are loaded together. Check each future entrywise path by its basis or shape, operation and learner action. The component subtraction on displacements starts from two points. Entrywise subtraction starts from two vectors.

#### Distinctness Review

- The component sum/difference and matrix sum/difference pairs differ by the scalar operation. Vector and matrix definitions share the entrywise Area and differ by their input structure. Within a family, a shared calculation view preserves the operation supplied by the generator.
- Check nearby definitions for head-to-tail addition, parallelogram addition and tip-to-tip subtraction. The geometric construction required from the learner distinguishes them. The magnitude-generalization and polar-resultant definitions also share vector geometry but require different responses.
- C.11 column multiplication is a special input shape for C.8 matrix multiplication. C.11 also requires the coordinate-vector interpretation. C.12 specifies a plane transformation and a geometric response. Determinant-based invertibility, area scaling and the neutral role of the identity matrix make distinct claims.
- The matrix-law tasks may be adjacent to earlier scalar-law definitions through ontology specialization. They require a matrix-specific operation as well. No complete competency pair is declared equivalent. Review `target-distinctness.md` against these predictions after approval.

## Open Questions

None.
