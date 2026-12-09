# CCSS High School G-GPE Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 9 of its suggested order.

## Source Scope

| Leaf | Source quotation |
|---|---|
| `G-GPE.A.1` | “Derive the equation of a circle of given center and radius using the Pythagorean Theorem; complete the square to find the center and radius of a circle given by an equation.” |
| `G-GPE.A.2` | “Derive the equation of a parabola given a focus and directrix.” |
| `G-GPE.A.3` | “(+)Derive the equations of ellipses and hyperbolas given the foci, using the fact that the sum or difference of distances from the foci is constant.” |
| `G-GPE.B.4` | “Use coordinates to prove simple geometric theorems algebraically.” |
| `G-GPE.B.5` | “Prove the slope criteria for parallel and perpendicular lines and use them to solve geometric problems (e.g., find the equation of a line parallel or perpendicular to a given line that passes through a given point).” |
| `G-GPE.B.6` | “Find the point on a directed line segment between two given points that partitions the segment in a given ratio.” |
| `G-GPE.B.7` | “Use coordinates to compute perimeters of polygons and areas of triangles and rectangles, e.g., using the distance formula.” |

## Proposed Disposition

### Proposed Active Targets

None.

### Proposed Beyond-Scope Entries

None.

### Proposed Intentional Equivalences

None.

### Proposed Ontology TODOs

None.

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand and ＋ means new. Each row gives the leaf and proposed prefix suffix. In the dimensions column unqualified mathematical names denote `Area`, and **Cartesian** denotes `Scope.CartesianCoordinateSystem`. Each list is an `.addLabels` conjunction. “Vary” means `.applyLabelVariants` with the stated alternatives. A module id followed by a plan in parentheses is proposed and owned by that plan; this plan consumes it.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `G-GPE.A.1-derive-circle-equation` | Circle, CoordinateDistance, PythagoreanTheorem, Equation, Cartesian, `Scope.TwoVariables`, `Ability.ProcedureDerivation` | For variable point P on the circle, use coordinate displacements from (h,k) as legs and fixed r as hypotenuse. Obtain (x−h)²+(y−k)²=r² and explain why it characterizes the locus. | `coordinate-conic-equations` | ＋ `coordinate-conic-relations` | ＋ `conic-equation-derivation` |
| `G-GPE.A.1-recover-circle-center-radius` | Circle, CompletingSquare, Equation, Cartesian, `Ability.ProcedureExecution` | Given an expanded equation representing a real circle of positive radius, normalize its leading coefficient if needed, complete both squares, then give the signed center coordinates and positive radius. | `coordinate-conic-equations` | ＋ `coordinate-conic-relations` | ＋ `circle-equation-parameter-recovery` |
| `G-GPE.A.2-derive-parabola-equation` | Parabola, ConicFocus, ConicDirectrix, Equation, Cartesian, `Scope.TwoVariables`, `Ability.ProcedureDerivation` | Mark a focus off the directrix. Equate distance to the focus with perpendicular distance to the directrix for an arbitrary point. Obtain the equation and explain why each solution has that property. Include different axis orientations. | `coordinate-conic-equations` | ＋ `coordinate-conic-relations` | ＋ `conic-equation-derivation` |
| `G-GPE.A.3-derive-ellipse-equation` | Ellipse, ConicFocus, CoordinateDistance, Equation, Cartesian, `Scope.TwoVariables`, `Ability.ProcedureDerivation` | Supply foci and a constant sum greater than focal separation. Write both distances, derive the equation with reversible steps or check extraneous solutions, and recover the original constant-sum locus. | `coordinate-conic-equations` | ＋ `coordinate-conic-relations` | ＋ `conic-equation-derivation` |
| `G-GPE.A.3-derive-hyperbola-equation` | Hyperbola, ConicFocus, CoordinateDistance, Equation, Cartesian, `Scope.TwoVariables`, `Ability.ProcedureDerivation` | Supply distinct foci and a positive constant smaller than focal separation. Derive the locus from the absolute difference, keep both branches and explain any squaring restrictions. | `coordinate-conic-equations` | ＋ `coordinate-conic-relations` | ＋ `conic-equation-derivation` |
| `G-GPE.B.4-prove-coordinate-geometry-claims` | Cartesian, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. Vary [Rectangle, CoordinateDistance], [Circle, CoordinateDistance], [Parallelogram, MidpointCalculation]. | Use exact coordinates to decide a rectangle or circle-membership claim about specified points. Explain in words how the algebra settles the claim, identifying a failed necessary condition when the answer is negative. For the general parallelogram result, use symbolic vertices to prove that the diagonals have the same midpoint. | `algebraic-coordinate-proofs` | ＋ `coordinate-figure-proof-relations` | ＋ `coordinate-figure-proof` |
| `G-GPE.B.5-prove-slope-criteria` | Slope, Cartesian, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. Vary ParallelismRelation / PerpendicularityRelation. | Establish both directions for distinct lines using general directions or slope triangles. Handle vertical parallels, horizontal/vertical perpendiculars and the domain of the negative-reciprocal rule explicitly. | `coordinate-line-criteria` | ＋ `coordinate-line-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-GPE.B.5-use-slope-criteria` | Slope, Cartesian, `Ability.ProcedureExecution`. Vary ParallelismRelation / PerpendicularityRelation. | Impose the required relation on a line through a given point, form an equation and check incidence and direction. Also allow determinations of whether specified lines have the required relation. | `coordinate-line-criteria` | ＋ `coordinate-line-relations` | ＋ `slope-criterion-application` |
| `G-GPE.B.6-divide-directed-segment` | LineSegment, OrderedCoordinatePair, ProportionalScaling, Cartesian, `Scope.ProportionalShares`, `Ability.ProcedureExecution` | Show ordered endpoints A,B, and AP:PB=m:n for positive m,n. Obtain `P = A + (m/(m+n)) · (B−A)`. Verify internal division, unequal ratios and direction reversal. | `coordinate-segment-division` | ＋ `directed-segment-ratios` | ＋ `coordinate-segment-division` |
| `G-GPE.B.7-compute-coordinate-perimeter` | Polygon, PerimeterCalculation, CoordinateDistance, Cartesian, `Ability.ProcedureExecution` | Recover all edge lengths of a simple polygon from its ordered coordinates, including slanted edges and the closing edge. Sum and report length units. | `coordinate-polygon-measures` | ＋ `coordinate-polygon-measures` | ＋ `coordinate-polygon-measurement` |
| `G-GPE.B.7-compute-coordinate-area` | AreaCalculation, Cartesian, `Ability.ProcedureExecution`. Vary Triangle / Rectangle. | Derive the needed dimensions or signed coordinate products from the vertices and report area in square units. Include rotated rectangles and triangles whose vertical altitude falls outside the base segment. | `coordinate-polygon-measures` | ＋ `coordinate-polygon-measures` | ＋ `coordinate-polygon-measurement` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 11 | 16 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Conic locus and equation.** The pinned ontology defines the focal conditions on `Parabola`, `Ellipse` and `Hyperbola`, and separately represents the role of focus and directrix. `CompletingSquare` expresses recovering the circle parameters. A fixed sum or difference is necessary input in addition to the foci. Center, radius, directrix and signed offsets belong in the mathematical instance. For tilted axes, allow equivalent implicit equations. The optional (+) standard is in scope.
2. **Coordinate evidence.** `CoordinateDistance` covers point-to-point distances. Distance to the directrix follows from the `Parabola` and `ConicDirectrix` definitions. Each planned B.4 prompt uses `Scope.DirectProof` (C1). Unequal diagonal lengths, for example, directly prove that a specified quadrilateral cannot be a rectangle. Reserve `Scope.DisproofByCounterexample` for a prompt that asks the learner to refute a general claim with an instance. The three planned variants cover the given-points tasks and the general diagonal-midpoint proof.
3. **Directed division and polygon measures.** `Scope.ProportionalShares` fixes the interpretation of the ratio along the directed segment. Its midpoint case does not cover unequal shares. Cartesian coordinates supply all metric data in B.7. The distance formula is one approach; triangle and rectangle area may also follow from perpendicular heights or determinant calculations.

### Implementation Design Decisions

G-GPE owns two payload families of the consolidated plan. `coordinate-conic-relations` owns circle and conic equations (O12): the circle instances of A-REI.D.10 and the line–circle example of A-REI.C.7 reuse its equation type. Coordinate segments and polygons (O11) keep the live pair `pythagorean-length-relations#pythagorean-coordinate-distance` for the distance between two points, add `directed-segment-ratios` for directed division with the midpoint as its 1:1 case, and add `coordinate-polygon-measures` for whole-polygon measures. The existing `coordinate-polygons` contract requires a horizontal or vertical boundary edge on every draw for its Grade 6 side-length views. A rotated rectangle can have four slanted sides. The new producer reuses the exact simple-boundary geometry test and supplies the full distance or area calculation. N-CN.B.6 keeps `complex-plane-segments` for the complex representation. The circle, parabola, ellipse and hyperbola derivations ask for the equation characterizing all ordered pairs (x, y) on a locus. Both coordinates are designated unknowns, so use `Scope.TwoVariables`. Reading a center and radius from a fixed equation treats them as parameters to recover. Checking a supplied point fixes both coordinates. [Variable cardinality #101](https://github.com/christian-bick/edugraph-ontology/issues/101)

The *prove* rows of B.4 and B.5 follow C1. The slope-criteria proof uses the shared view `euclidean-theorem-proof` of the G-CO plan on `coordinate-line-relations` (C5). B.4 keeps `coordinate-figure-proof`, because its prompt asks the learner to prove or refute a claim about given coordinates. The perimeter and area computations of B.7 share one view with a profile per measure (C5).

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Conic equations | `Area.Circle`, `Area.Parabola`, `Area.Ellipse`, `Area.Hyperbola`, `Area.ConicFocus`, `Area.ConicDirectrix`, `Area.CoordinateDistance`, `Area.PythagoreanTheorem`, `Area.CompletingSquare`, `Area.Equation`, `Scope.CartesianCoordinateSystem`, `Scope.TwoVariables` as selected | `coordinate-conic-relations` | Coordinates, defining data, exact locus equation and equivalent forms or distance identities appropriate to the selected conic. |
| Conic equations | `Ability.ProcedureDerivation` / `Ability.ProcedureExecution` | `conic-equation-derivation` / `circle-equation-parameter-recovery` | Work from the geometric definition to an equation / rewrite the supplied equation and extract both parameters. |
| Coordinate proof | `Area.Rectangle`, `Area.Circle`, `Area.CoordinateDistance`, `Area.Parallelogram`, `Area.MidpointCalculation`, `Scope.CartesianCoordinateSystem` as selected | `coordinate-figure-proof-relations` | Exact distances or shared diagonal midpoints in a labeled coordinate configuration, with hypotheses sufficient for the claimed result. |
| Coordinate proof | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `coordinate-figure-proof` | Ask the learner to explain in words why the exact coordinate evidence establishes or refutes the stated claim. |
| Line criteria | `Area.Slope`, `Area.ParallelismRelation` / `Area.PerpendicularityRelation`, `Scope.CartesianCoordinateSystem` | `coordinate-line-relations` | General direction identities, or specific lines with labeled point and exact coordinate data. |
| Line criteria | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` / `Ability.ProcedureExecution` | `euclidean-theorem-proof` (G-CO) / `slope-criterion-application` | Prove a criterion and its converse / use a criterion on supplied data. |
| Directed segments | `Area.LineSegment`, `Area.OrderedCoordinatePair`, `Area.ProportionalScaling`, `Scope.ProportionalShares`, `Scope.CartesianCoordinateSystem` | `directed-segment-ratios` | Ordered labeled endpoints, exact positive ratio and correctly weighted coordinates. |
| Directed segments | `Ability.ProcedureExecution` | `coordinate-segment-division` | Compute the interior point for the stated order of shares. |
| Polygon measures | `Area.Polygon`, `Area.CoordinateDistance`, `Area.PerimeterCalculation`, `Area.AreaCalculation`, `Area.Triangle`, `Area.Rectangle` as selected | `coordinate-polygon-measures` | Closed ordered vertices and exact edge lengths or the validated dimensions or coordinate products needed for area. |
| Polygon measures | `Scope.CartesianCoordinateSystem`, `Ability.ProcedureExecution` | `coordinate-polygon-measurement` | Use vertex coordinates to compute the requested boundary or interior measure with appropriate units. |

#### Expected Active Matches

No added or removed active pairs. Each proposed implementation permutation should have no genuine production path until its named modules support the mathematical relation and the requested action.

#### Matching-Diff Review

1. Check that `pythagorean-length-relations#pythagorean-coordinate-distance` continues to find a numerical distance only. A single right-triangle calculation cannot derive a circle equation for a variable point.
2. Inspect `slope-triangle-configurations` and existing proportional-line views for accidental matches. Invariance of slope on a line differs from proving or applying a relationship between two lines.
3. Existing `coordinate-polygons` views construct a named polygon or use a coordinate-aligned side. B.7 needs the entire polygon for perimeter or the specified region for area, including tilted figures.
4. The proof rows carry `Scope.DirectProof`. Confirm that no view admitting an informal argument matches them, and that the numerical distance pair does not match a proof.

#### Distinctness Review

- Expect adjacent ellipse and hyperbola derivations and adjacent parallel/perpendicular permutations. Their focal invariants or direction conditions distinguish them. Proving a criterion and applying a criterion have different Ability labels.
- Grade 8's point-distance calculation and Grade 6's aligned-side calculation are supporting steps. Neither constitutes an entire coordinate proof, perimeter or area task. Coordinate-based triangle proofs in G-CO should retain their own required theorem and hypotheses.
- `G-GPE.A.1` is adjacent to A-REI.D.10, which reads the graph of an equation as its solution set, and to the line–circle example of A-REI.C.7. The definitions stay distinct and share the conic equation type (O12).
- `G-GPE.B.6` and `B.7` are adjacent to N-CN.B.6, which computes distance and midpoint in the complex plane. The definitions stay distinct (O11).
- Review these predictions against `target-distinctness.md` in Pass 2.

## Open Questions

None.
