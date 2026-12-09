# CCSS High School G-SRT Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 8 of its suggested order.

## Source Scope

Both substandards inherit the parent instruction to “Verify experimentally the properties of dilations given by a center and a scale factor”.

| Leaf | Source quotation |
|---|---|
| `G-SRT.A.1a` | “A dilation takes a line not passing through the center of the dilation to a parallel line, and leaves a line passing through the center unchanged.” |
| `G-SRT.A.1b` | “The dilation of a line segment is longer or shorter in the ratio given by the scale factor.” |
| `G-SRT.A.2` | “Given two figures, use the definition of similarity in terms of similarity transformations to decide if they are similar; explain using similarity transformations the meaning of similarity for triangles as the equality of all corresponding pairs of angles and the proportionality of all corresponding pairs of sides.” |
| `G-SRT.A.3` | “Use the properties of similarity transformations to establish the AA criterion for two triangles to be similar.” |
| `G-SRT.B.4` | “Prove theorems about triangles. Theorems include: a line parallel to one side of a triangle divides the other two proportionally, and conversely; the Pythagorean Theorem proved using triangle similarity.” |
| `G-SRT.B.5` | “Use congruence and similarity criteria for triangles to solve problems and to prove relationships in geometric figures.” |
| `G-SRT.C.6` | “Understand that by similarity, side ratios in right triangles are properties of the angles in the triangle, leading to definitions of trigonometric ratios for acute angles.” |
| `G-SRT.C.7` | “Explain and use the relationship between the sine and cosine of complementary angles.” |
| `G-SRT.C.8` | “Use trigonometric ratios and the Pythagorean Theorem to solve right triangles in applied problems.” |
| `G-SRT.D.9` | “Derive the formula A = 1/2 ab sin(C) for the area of a triangle by drawing an auxiliary line from a vertex perpendicular to the opposite side.” |
| `G-SRT.D.10` | “Prove the Laws of Sines and Cosines and use them to solve problems.” |
| `G-SRT.D.11` | “Understand and apply the Law of Sines and the Law of Cosines to find unknown measurements in right and non-right triangles (e.g., surveying problems, resultant forces).” |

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

A bare module ID means reuse, △ means expand, and ＋ means new. Each row gives the shared labels for one builder. Each “choose” clause is a separate `.applyLabelVariants` dimension, with one label selected from each. A module id followed by a plan in parentheses is proposed and owned by that plan; this plan consumes it.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `G-SRT.A.1a` Verify how a dilation maps lines | `Area.Dilation`, `Area.Line`, `Area.ParallelismRelation`, `Scope.VisualGeometry`, `Ability.HypothesisValidation` | Plot the images of marked points under several positive, nonunit scale factors. Compare lines through and away from the named center. Record enough image points to distinguish the same entire line from a distinct parallel line. | `dilation-incidence-experiments` | △ `plane-transformation-relations` | △ `plane-transformation-experiment` |
| `G-SRT.A.1b` Verify how a dilation scales segment length | `Area.Dilation`, `Area.LineSegment`, `Area.MeasuringLength`, `Area.ProportionalScaling`, `Scope.VisualGeometry`, `Ability.HypothesisValidation` | Measure corresponding segments in trial diagrams, divide image length by original length, and compare the quotients with the given factors for an enlargement and a reduction. | `dilation-incidence-experiments` | △ `plane-transformation-relations` | △ `plane-transformation-experiment` |
| `G-SRT.A.2` Decide whether a pair of figures is similar | `Area.SimilarityRelation`, `Area.GeometricTransformations`, `Scope.TwoDimensional`, `Ability.ConceptClassification`, `Ability.SpatialInterpretation` | Inspect corresponding vertices of plane figures. Give a similarity transformation or sequence for a positive decision, or use a failed invariant to rule out every such map. Include dissimilar pairs and congruent pairs with scale factor one. | `similarity-decision` | △ `plane-transformation-relations` | `plane-transformation-decision` (G-CO) |
| `G-SRT.A.2` Explain corresponding angles and side ratios for triangles | `Area.SimilarityRelation`, `Area.Triangle`, `Area.Dilation`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Given a triangle and its image, justify why a dilation multiplies every side by the same factor and preserves every angle, and why following it by rigid motion preserves those relationships. Name the correspondence for every vertex and side. | `triangle-similarity-correspondence` | △ `plane-transformation-relations` | ＋ `triangle-correspondence-explanation` |
| `G-SRT.A.3` Establish AA by similarity transformations | `Area.AATriangleSimilarity`, `Area.Dilation`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Given arbitrary nondegenerate triangles with two equal pairs of corresponding angles, prove AA in writing. Dilate to match the sides between the marked angles, then align them by a rigid motion with the third vertices on the same side. Explain why the equal angles determine the same two rays and why their unique intersection forces the third vertices to coincide. | `euclidean-theorem-proofs` (G-CO) | △ `plane-angle-theorem-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-SRT.B.4` Prove the forward triangle proportionality theorem | `Area.TriangleProportionalityTheorem`, `Area.AATriangleSimilarity`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | From the marked parallel line, establish corresponding angles, apply AA, and derive proportional divisions on the other two sides. Use symbolic lengths valid for the general diagram. | `euclidean-theorem-proofs` (G-CO) | △ `plane-angle-theorem-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-SRT.B.4` Prove the converse of the triangle proportionality theorem | `Area.TriangleProportionalityTheorem`, `Area.SASTriangleSimilarity`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Start from proportional divisions. Derive corresponding whole-side ratios, use the common included angle to prove SAS similarity, and infer parallelism from equal corresponding angles. | `euclidean-theorem-proofs` (G-CO) | △ `plane-angle-theorem-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-SRT.B.4` Prove the Pythagorean theorem by similarity | `Area.PythagoreanTheorem`, `Area.AATriangleSimilarity`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Drop the altitude to the hypotenuse of a general right triangle. Identify the similar triangles, derive each leg-square relation, then add them to obtain the theorem. | `pythagorean-similarity-proof` | △ `pythagorean-proof-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-SRT.B.5` Solve problems using triangle criteria | `Ability.ProcedureIdentification`, `Ability.ProcedureExecution`. Choose `Area.SSSTriangleCongruence` or `Area.SASTriangleCongruence` or `Area.ASATriangleCongruence` or `Area.AATriangleSimilarity` or `Area.SASTriangleSimilarity` or `Area.SSSTriangleSimilarity` | Use givens in a composite figure to identify a sufficient criterion. Calculate a requested side or angle by using congruence or proportional correspondence. | `triangle-criteria-applications` | ＋ `triangle-criteria-relations` | ＋ `triangle-criterion-solve` |
| `G-SRT.B.5` Prove geometric relationships using triangle criteria | `Scope.DirectProof`, `Ability.ProcedureIdentification`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. Choose `Area.SSSTriangleCongruence` or `Area.SASTriangleCongruence` or `Area.ASATriangleCongruence` or `Area.AATriangleSimilarity` or `Area.SASTriangleSimilarity` or `Area.SSSTriangleSimilarity` | Identify a justified criterion in a larger figure, show that its hypotheses hold, and use the established correspondence to prove a further geometric claim. | `triangle-criteria-applications` | ＋ `triangle-criteria-relations` | ＋ `triangle-criterion-proof` |
| `G-SRT.C.6` Explain why the right-triangle ratio depends only on the acute angle | `Area.AATriangleSimilarity`, `Area.RightTriangle`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. Choose `Area.Sine` or `Area.Cosine` or `Area.Tangent` | Compare differently sized right triangles with a common acute angle. Use AA and cancellation of the common scale factor to justify invariance of the indicated opposite, adjacent or hypotenuse ratio. | `right-triangle-ratio-definitions` | ＋ `right-triangle-ratio-relations` | ＋ `right-triangle-ratio-explanation` |
| `G-SRT.C.6` Define the trigonometric ratios for an acute angle | `Area.AcuteAngle`, `Area.RightTriangle`, `Ability.TextualArticulation`. Choose `Area.Sine` or `Area.Cosine` or `Area.Tangent` | Mark the reference angle. State the named trigonometric ratio in words or in labeled side lengths and identify hypotenuse, adjacent leg and opposite leg as needed. | `right-triangle-ratio-definitions` | ＋ `right-triangle-ratio-relations` | ＋ `right-triangle-ratio-definition` |
| `G-SRT.C.7` Explain the complementary-angle sine and cosine identity | `Area.ComplementaryAngleIdentities`, `Area.RightTriangle`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Show why the leg opposite one acute angle is adjacent to its complement and the hypotenuse is shared. Express the resulting sine–cosine equality. | `complementary-angle-identities` | ＋ `right-triangle-ratio-relations` | ＋ `right-triangle-ratio-explanation` |
| `G-SRT.C.7` Use the complementary-angle identity | `Area.ComplementaryAngleIdentities`, `Ability.ProcedureExecution` | Given an angle or function value, recover the corresponding sine or cosine using complementary measures. Accept both directions of the same identity. | `complementary-angle-identities` | ＋ `right-triangle-ratio-relations` | ＋ `complementary-angle-calculation` |
| `G-SRT.C.8` Solve a right triangle in an applied setting | `Area.RightTriangle`, `Area.PythagoreanTheorem`, `Ability.TextualReception`, `Ability.ProcedureExecution`. Choose `Area.Sine` or `Area.Cosine` or `Area.Tangent` | Translate indispensable measurements or a requested physical quantity from the story. Use the Pythagorean relation and the selected trigonometric ratio to recover missing lengths and angles, then report units. | `applied-right-triangle-solving` | ＋ `right-triangle-ratio-relations` | ＋ `applied-right-triangle-solve` |
| `G-SRT.D.9` Derive the sine area formula by drawing an altitude | `Area.TriangleSineAreaFormula`, `Area.PerpendicularityRelation`, `Area.Sine`, `Ability.SpatialGeneration`, `Ability.ProcedureDerivation` | Draw the auxiliary altitude to the opposite side or its extension. Label the height via the sine of the included angle and substitute it in the base–height formula. Show how an exterior altitude works for an obtuse included angle. | `triangle-sine-area-derivation` | ＋ `triangle-trigonometric-relations` | ＋ `triangle-sine-area-derivation` |
| `G-SRT.D.10` Prove the Law of Sines | `Area.LawOfSines`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Construct an altitude and equate the two expressions for its length to link opposite side–sine pairs. Relabel to obtain the full relation and justify the obtuse case. | `triangle-trigonometric-laws` | ＋ `triangle-trigonometric-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-SRT.D.10` Prove the Law of Cosines | `Area.LawOfCosines`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Resolve a side into its projection and perpendicular component. Use the Pythagorean theorem and the sine–cosine square identity to derive the cosine correction term, including its sign for an obtuse angle. | `triangle-trigonometric-laws` | ＋ `triangle-trigonometric-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-SRT.D.10` Solve problems using the Laws of Sines and Cosines | `Ability.ProcedureExecution`. Choose `Area.LawOfSines` or `Area.LawOfCosines` | Use opposite or included-angle data to solve a problem with the appropriate law. Possible questions include finding a length or deciding whether a triangle with the proposed measurements can exist. | `triangle-trigonometric-laws` | ＋ `triangle-trigonometric-relations` | ＋ `triangle-law-problem` |
| `G-SRT.D.11` Find unknown measurements in right and non-right triangles | `Ability.ProcedureExecution`. Choose `Area.LawOfSines` or `Area.LawOfCosines`. Choose `Area.RightTriangle` or `Area.AcuteTriangle` or `Area.ObtuseTriangle`. Choose `Area.LengthCalculation` or `Area.AngleCalculation` | Recover a marked side length or angle from appropriate data, identifying the correct angle–side correspondence. For ambiguous sine data return all admissible measurements or use givens that determine the intended triangle. | `triangle-law-measurements` | ＋ `triangle-trigonometric-relations` | ＋ `triangle-law-problem` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 20 | 48 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Dilation and similarity.** `Area.Dilation` specifies a center and a scale factor. The through-center and off-center cases jointly describe how a dilation maps lines. `Area.SimilarityRelation` covers equality of corresponding angles and proportional corresponding sides. A decision about arbitrary figures needs negative cases and the possibility of scale factor one. The triangle explanation needs a proof of the effect on all corresponding parts.
2. **Triangle criteria.** The pinned catalog distinguishes AA, SAS and SSS similarity and ASA, SAS and SSS congruence. Use these as alternative sufficient criteria for the applications in B.5. Related cases can be reasoned through those criteria, such as reducing AAS to ASA by angle sum. The two directions of `Area.TriangleProportionalityTheorem` share a named theorem. Their premises and conclusions reverse. The chosen forward proof derives proportionality via AA, while the converse establishes SAS similarity from side ratios and concludes parallelism.
3. **Trigonometric ratios.** The definitions of `Area.Sine`, `Area.Cosine` and `Area.Tangent` expressly include their acute-angle, right-triangle meanings. The selected ratio must be observable in each task. A named ratio, its independence of scale, a complementary-angle identity, the sine area formula, and the general laws each make a different mathematical demand.
4. **Application and measurement.** C.8 requires a meaningful applied setting. The story supplies necessary data or the physical unknown. D.11 gives surveying and forces as examples and also covers self-contained geometric diagrams. Its positive angles and valid side lengths follow from the geometric construction. A target-wide numerical bound would have no basis in the source.

### Implementation Design Decisions

Dilation experiments expand the existing transformation modules. The generator currently admits dilation for similarity and coordinate cases only. The experiment currently tests invariance under rigid motion. The expanded experiment must permit coincident image lines in through-center trials and record different segment lengths after nonunit scaling. The similarity decision requires a decision leaf offering both positive and negative inputs. The separate correspondence explanation quantifies over each angle and side of a triangle.

Use a separate view when the learner changes from deriving to applying, from calculating to proving, or from giving a named ratio to explaining its invariance. Related leaves may share a diagram and an Ability-neutral triangle model. Package references in the disposition table identify the participating modules for each competency. A package that appears on several rows owns the union of those listed module roles.

The proofs in A.3, B.4, B.5 and D.10 require deductions from the given hypotheses (`Scope.DirectProof`, `Ability.DeductiveReasoning`). Each prompt asks the learner to explain in words why the geometric or trigonometric steps establish the result (`Ability.TextualArticulation`, C1). The explanation tasks in A.2, C.6 and C.7 keep their existing Abilities. The shared `euclidean-theorem-proof` view owns the proof-method Scope for AA, triangle proportionality in both directions, the similarity proof of the Pythagorean theorem and the two trigonometric laws. The AA and proportionality proofs use `plane-angle-theorem-relations` through the G-CO package `euclidean-theorem-proofs` (C5). The midsegment theorem of G-CO.C.10 is a special case of the proportionality theorem. B.5 keeps its own proof view because it also claims `Ability.ProcedureIdentification`.

Views are shared where the Ability and the response are the same (C5). The similarity decision uses `plane-transformation-decision`, owned by the G-CO plan, and carries the same transformation and plane labels as the congruence decision of G-CO.B.6. The invariance explanation of C.6 and the identity explanation of C.7 share `right-triangle-ratio-explanation`. The law problems of D.10 and the measurements of D.11 share `triangle-law-problem`.

`right-triangle-ratio-relations` owns the right triangle with its side ratios for all categories (O10). F-TF.A.3 consumes it through a special-angle profile for the 30°–60°–90° and 45°–45°–90° triangles, so the payload must admit exact side ratios.

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| `G-SRT.A.1a` Verify how a dilation maps lines | `Area.Dilation`, `Area.Line`, `Area.ParallelismRelation` | `plane-transformation-relations` generator | Line points, center, factor and transformed line agree in every trial. |
| `G-SRT.A.1a` Verify how a dilation maps lines | `Scope.VisualGeometry`, `Ability.HypothesisValidation` | `plane-transformation-experiment` view | Ask for repeated diagram trials and the evidence supporting each line-image case. |
| `G-SRT.A.1b` Verify how a dilation scales segment length | `Area.Dilation`, `Area.LineSegment`, `Area.MeasuringLength`, `Area.ProportionalScaling` | `plane-transformation-relations` generator | Endpoints and their true lengths demonstrate the multiplier under dilation. |
| `G-SRT.A.1b` Verify how a dilation scales segment length | `Scope.VisualGeometry`, `Ability.HypothesisValidation` | `plane-transformation-experiment` view | Ask the learner to measure and compare the ratios across drawn trials. |
| `G-SRT.A.2` Decide whether a pair of figures is similar | `Area.SimilarityRelation`, `Area.GeometricTransformations`, `Scope.TwoDimensional` | `plane-transformation-relations` generator | Figures and admissible correspondences support either a similarity map or an invariant contradicting similarity. |
| `G-SRT.A.2` Decide whether a pair of figures is similar | `Ability.ConceptClassification`, `Ability.SpatialInterpretation` | `plane-transformation-decision` view (G-CO) | Ask for a yes/no classification with a spatial witness or a violated invariant. |
| `G-SRT.A.2` Explain corresponding angles and side ratios for triangles | `Area.SimilarityRelation`, `Area.Triangle`, `Area.Dilation` | `plane-transformation-relations` generator | Every triangle vertex, angle pair and corresponding length factor is recoverable from the map. |
| `G-SRT.A.2` Explain corresponding angles and side ratios for triangles | `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `triangle-correspondence-explanation` view | Ask for a written argument transferring angle equality and the same ratio to every corresponding pair. |
| `G-SRT.A.3` Establish AA by similarity transformations | `Area.AATriangleSimilarity`, `Area.Dilation` | `plane-angle-theorem-relations` generator | Supply the two angle correspondences and the positive dilation factor given by the ratio of the sides between those angles. Allow either orientation of the triangles. |
| `G-SRT.A.3` Establish AA by similarity transformations | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `euclidean-theorem-proof` view (G-CO) | Ask the learner to justify the dilation and alignment, including a reflection if needed, and to explain in writing why the two rays have just one possible third vertex. |
| `G-SRT.B.4` Prove the forward triangle proportionality theorem | `Area.TriangleProportionalityTheorem`, `Area.AATriangleSimilarity` | `plane-angle-theorem-relations` generator | Parallel marking and AA correspondences yield the side-division proportion. |
| `G-SRT.B.4` Prove the forward triangle proportionality theorem | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `euclidean-theorem-proof` view (G-CO) | Elicit a written deduction from parallelism to proportionality. |
| `G-SRT.B.4` Prove the converse of the triangle proportionality theorem | `Area.TriangleProportionalityTheorem`, `Area.SASTriangleSimilarity` | `plane-angle-theorem-relations` generator | Proportional divisions and common included angle yield SAS similarity and then parallelism. |
| `G-SRT.B.4` Prove the converse of the triangle proportionality theorem | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `euclidean-theorem-proof` view (G-CO) | Elicit a written deduction from proportional division to parallelism. |
| `G-SRT.B.4` Prove the Pythagorean theorem by similarity | `Area.PythagoreanTheorem`, `Area.AATriangleSimilarity` | `pythagorean-proof-relations` generator | An altitude creates similar right triangles and the leg-square relations. |
| `G-SRT.B.4` Prove the Pythagorean theorem by similarity | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `euclidean-theorem-proof` view (G-CO) | Require the learner to justify each similarity and combine its equations in writing. |
| `G-SRT.B.5` Solve problems using triangle criteria | `Area.SSSTriangleCongruence`, `Area.SASTriangleCongruence`, `Area.ASATriangleCongruence`, `Area.AATriangleSimilarity`, `Area.SASTriangleSimilarity`, `Area.SSSTriangleSimilarity` | `triangle-criteria-relations` generator | Givens satisfy the selected criterion and determine the sought measure. |
| `G-SRT.B.5` Solve problems using triangle criteria | `Ability.ProcedureIdentification`, `Ability.ProcedureExecution` | `triangle-criterion-solve` view | Require naming a sufficient criterion and carrying out the resulting computation. |
| `G-SRT.B.5` Prove geometric relationships using triangle criteria | `Area.SSSTriangleCongruence`, `Area.SASTriangleCongruence`, `Area.ASATriangleCongruence`, `Area.AATriangleSimilarity`, `Area.SASTriangleSimilarity`, `Area.SSSTriangleSimilarity` | `triangle-criteria-relations` generator | Givens satisfy the selected criterion and imply the requested downstream relationship. |
| `G-SRT.B.5` Prove geometric relationships using triangle criteria | `Scope.DirectProof`, `Ability.ProcedureIdentification`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `triangle-criterion-proof` view | Require naming the criterion and writing a valid chain of deductions to a new result. |
| `G-SRT.C.6` Explain why the right-triangle ratio depends only on the acute angle | `Area.AATriangleSimilarity`, `Area.RightTriangle`, `Area.Sine`, `Area.Cosine`, `Area.Tangent` | `right-triangle-ratio-relations` generator | A right triangle and a similar copy expose the same ratio at the selected acute angle. |
| `G-SRT.C.6` Explain why the right-triangle ratio depends only on the acute angle | `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `right-triangle-ratio-explanation` view | Require a written generalization justified by AA and cancellation of the scale factor. |
| `G-SRT.C.6` Define the trigonometric ratios for an acute angle | `Area.AcuteAngle`, `Area.RightTriangle`, `Area.Sine`, `Area.Cosine`, `Area.Tangent` | `right-triangle-ratio-relations` generator | The marked acute angle and labeled right-triangle sides determine the selected ratio. |
| `G-SRT.C.6` Define the trigonometric ratios for an acute angle | `Ability.TextualArticulation` | `right-triangle-ratio-definition` view | Ask for a definition in words or labeled-side notation with reference to the marked angle. |
| `G-SRT.C.7` Explain the complementary-angle sine and cosine identity | `Area.ComplementaryAngleIdentities`, `Area.RightTriangle` | `right-triangle-ratio-relations` generator | Complementary acute angles in one right triangle define equal cofunction ratios. |
| `G-SRT.C.7` Explain the complementary-angle sine and cosine identity | `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `right-triangle-ratio-explanation` view | Require a written derivation of the sine–cosine equality from shared sides. |
| `G-SRT.C.7` Use the complementary-angle identity | `Area.ComplementaryAngleIdentities` | `right-triangle-ratio-relations` generator | Angle arguments are complements and the sine and cosine values agree. |
| `G-SRT.C.7` Use the complementary-angle identity | `Ability.ProcedureExecution` | `complementary-angle-calculation` view | Ask the learner to transform an angle or function value by the complementary-angle identity. |
| `G-SRT.C.8` Solve a right triangle in an applied setting | `Area.RightTriangle`, `Area.PythagoreanTheorem`, `Area.Sine`, `Area.Cosine`, `Area.Tangent` | `right-triangle-ratio-relations` generator | The scenario’s right triangle satisfies both side-square and selected trigonometric relationships. |
| `G-SRT.C.8` Solve a right triangle in an applied setting | `Ability.TextualReception`, `Ability.ProcedureExecution` | `applied-right-triangle-solve` view | Place a necessary fact in the story and ask for the numerical right-triangle solution with units. |
| `G-SRT.D.9` Derive the sine area formula by drawing an altitude | `Area.TriangleSineAreaFormula`, `Area.PerpendicularityRelation`, `Area.Sine` | `triangle-trigonometric-relations` generator | Perpendicular height, labeled side lengths and included angle support a general area identity. |
| `G-SRT.D.9` Derive the sine area formula by drawing an altitude | `Ability.SpatialGeneration`, `Ability.ProcedureDerivation` | `triangle-sine-area-derivation` view | Require drawing the altitude and deriving the area formula from its sine representation. |
| `G-SRT.D.10` Prove the Law of Sines | `Area.LawOfSines` | `triangle-trigonometric-relations` generator | Nondegenerate side and angle correspondences support the general sine-law identities. |
| `G-SRT.D.10` Prove the Law of Sines | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `euclidean-theorem-proof` view (G-CO) | Ask for a written proof of the general Law of Sines. |
| `G-SRT.D.10` Prove the Law of Cosines | `Area.LawOfCosines` | `triangle-trigonometric-relations` generator | Labeled sides, included angle and projections support the cosine-law identity. |
| `G-SRT.D.10` Prove the Law of Cosines | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `euclidean-theorem-proof` view (G-CO) | Ask for a written proof of the general Law of Cosines. |
| `G-SRT.D.10` Solve problems using the Laws of Sines and Cosines | `Area.LawOfSines`, `Area.LawOfCosines` | `triangle-trigonometric-relations` generator | The selected law connects the supplied information to the claimed conclusion. |
| `G-SRT.D.10` Solve problems using the Laws of Sines and Cosines | `Ability.ProcedureExecution` | `triangle-law-problem` view | Ask the learner to carry out the selected law and use the result to answer the problem. |
| `G-SRT.D.11` Find unknown measurements in right and non-right triangles | `Area.LawOfSines`, `Area.LawOfCosines`, `Area.RightTriangle`, `Area.AcuteTriangle`, `Area.ObtuseTriangle`, `Area.LengthCalculation`, `Area.AngleCalculation` | `triangle-trigonometric-relations` generator | Shape class and opposite side–angle data support the selected law and requested length or angle. |
| `G-SRT.D.11` Find unknown measurements in right and non-right triangles | `Ability.ProcedureExecution` | `triangle-law-problem` view | Ask the learner to solve for the marked side or angle and interpret the valid measurements. |

#### Expected Active Matches

The preview 12 production matcher found no generator/view pair for any of the 48 implementation permutations. These competencies remain implementation TODOs.

#### Matching-Diff Review

1. Compare the dilation experiments with the Grade 8 rigid-motion experiments. A translation, reflection or rotation can preserve a segment’s length but cannot establish the scale-factor experiment. Check the existing transformation generator’s joint schema constraints as well as its list of capability labels.
2. Inspect `plane-transformation-relations#plane-transformation-criterion` and the sequence leaf. Their current questions already tell the learner the triangles are similar. The existing criterion illustration shows a pair of specific triangles and computes a ratio for one side pair. The HS decision must allow a negative judgment, and the triangle explanation must establish the general connection for all corresponding pairs.
3. Check that the G-SRT.A.3 request reaches `plane-angle-theorem-relations#euclidean-theorem-proof` and elicits the unique-intersection argument. The Grade 8 AA question in `plane-angle-informal-argument` accepts any valid general explanation even though its worked answer uses dilation. Verify the Grade 8 match separately. Inspect the Grade 8 side-finding and Pythagorean proof leaves for accidental matches to the similarity proof or applied trigonometry.
4. Keep triangle determination, scale drawings and slope triangles out of B.5. The requested decision is which criterion licenses a computation or a further deduction. D.9 requires the learner to draw the auxiliary line. Numerical area-by-dissection and applying a supplied sine formula each miss that action.
5. The proof rows carry `Scope.DirectProof`. Confirm that `pythagorean-proof-relations#pythagorean-proof-explanation` and `plane-angle-theorem-relations#plane-angle-informal-argument`, which admit informal arguments, do not match them.

#### Distinctness Review

- Compare A.2 with `8.G.A.4-interpret-similarity-criterion` and `8.G.A.4-describe-similarity-sequence`. A figure-classification task admits counterexamples. A general triangle correspondence argument quantifies over all side and angle pairs. Neither is the Grade 8 sequence-reading or construction task.
- Compare A.3 with `8.G.A.5-establish-aa-similarity`. The latter accepts another valid general argument. G-SRT requires the transformation method. Compare B.4 with the Grade 8 rearrangement proof and its SSS-based converse. The altitude proof has a different premise-to-conclusion chain.
- Compare C.7 explanation with execution, and D.10 proof with problem solving. D.10 asks for general use of the laws to solve problems. For example, a sine-law calculation yielding a putative sine greater than one can answer whether the data admit a triangle. D.11 asks for a missing measurement in right and non-right triangles. A numerical length problem can serve both definitions, whereas a feasibility judgment has no missing measurement as its answer. The broader D.10 builder can accept a genuine measurement projection. Review the narrower D.11 path to ensure its visible answer supplies the requested side or angle.
- The B.4 proofs differ from the Grade 8 `8.G.B.6` proof explanations by `Scope.DirectProof` and by `Area.AATriangleSimilarity` or `Area.SASTriangleSimilarity`. The proportionality proofs share the theorem package with `G-CO.C.10-prove-triangle-midsegment`, their special case.
- G-SRT.C.6–C.8 are adjacent to F-TF.A.3, which derives exact values from special right triangles. The definitions stay distinct and share the generator `right-triangle-ratio-relations` (O10).
- Review the generated `target-distinctness.md` before accepting the target files. These are predictions.

## Open Questions

None.

## Implementation notes

The A.2 decision uses `plane-similarity-relations` and `plane-similarity-decision` for positive, negative and scale-one cases. The separate `triangle-similarity-correspondences` owner supplies exact named vertices and side ratios for the correspondence explanation.
