# CCSS High School G-C Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 8 of its suggested order.

## Source Scope

| Leaf | Source quotation |
|---|---|
| `G-C.A.1` | “Prove that all circles are similar.” |
| `G-C.A.2` | “Identify and describe relationships among inscribed angles, radii, and chords. Include the relationship between central, inscribed, and circumscribed angles; inscribed angles on a diameter are right angles; the radius of a circle is perpendicular to the tangent where the radius intersects the circle.” |
| `G-C.A.3` | “Construct the inscribed and circumscribed circles of a triangle, and prove properties of angles for a quadrilateral inscribed in a circle.” |
| `G-C.A.4` | “Construct a tangent line from a point outside a given circle to the circle.” |
| `G-C.B.5` | “Derive using similarity the fact that the length of the arc intercepted by an angle is proportional to the radius, and define the radian measure of the angle as the constant of proportionality; derive the formula for the area of a sector.” |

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

A bare module ID means reuse, △ means expand, and ＋ means new. Each row gives the labels to add to one builder. A module id followed by a plan in parentheses is proposed and owned by that plan; this plan consumes it.

**Construction methods** is the variant dimension defined in the G-CO plan. These rows use its two straightedge-and-compass alternatives: {`Area.StraightedgeAndCompassConstruction`, `Scope.Compass`, `Scope.Straightedge` / `Area.StraightedgeAndCompassConstruction`, `Scope.DigitalGeometryTool`}.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `G-C.A.1` Prove all circles are similar | `Area.Circle`, `Area.SimilarityRelation`, `Area.Translation`, `Area.Dilation`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Given arbitrary centers and positive radii, translate the centers together and dilate by the ratio of radii. Use the defining distance to the center and the inverse map to show that the entire first circle maps onto the second. | `circle-similarity-proof` | ＋ `circle-similarity-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-C.A.2` Relate a chord to the radius perpendicular to it | `Area.ChordCenterRelation`, `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | Identify the perpendicular from the center to the chord. State which segments have equal lengths and how the chord is bisected. | `circle-diagram-relationships` | ＋ `circle-theorem-relations` | ＋ `circle-relationship-description` |
| `G-C.A.2` Relate central and inscribed angles | `Area.InscribedAngleTheorem`, `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | Identify the common intercepted arc and describe the half-angle relationship with the correctly chosen central angle, including major arcs where appropriate. | `circle-diagram-relationships` | ＋ `circle-theorem-relations` | ＋ `circle-relationship-description` |
| `G-C.A.2` Relate central and circumscribed angles | `Area.CircumscribedAngleTheorem`, `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | Identify both contact-point radii and tangent rays. Describe how the exterior angle and the minor central angle are supplementary, and relate it to an inscribed angle when both intercept the same minor arc. | `circle-diagram-relationships` | ＋ `circle-theorem-relations` | ＋ `circle-relationship-description` |
| `G-C.A.2` Describe the angle subtended by a diameter | `Area.DiameterAngleTheorem`, `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | Identify a diameter as the intercepted chord, locate the vertex on the circle, and state why the marked angle is a right angle. | `circle-diagram-relationships` | ＋ `circle-theorem-relations` | ＋ `circle-relationship-description` |
| `G-C.A.2` Describe the radius–tangent relationship | `Area.TangentRadiusRelation`, `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | Identify the point of tangency and distinguish the radius ending there from other radii and secants. State the perpendicular relationship. | `circle-diagram-relationships` | ＋ `circle-theorem-relations` | ＋ `circle-relationship-description` |
| `G-C.A.3` Construct the incircle of a triangle | `Area.TriangleIncenterTheorem`, `Area.LocusIntersectionConstruction`, `Ability.ProcedureExecution`, `Ability.VisualArticulation` × Construction methods | Construct the intersection of internal angle bisectors, drop a perpendicular to a side for the radius, and draw the circle tangent to every side. Retain the intermediate marks. | `euclidean-construction-drawing` | `euclidean-construction-relations` (G-CO) | `euclidean-construction-drawing` (G-CO) |
| `G-C.A.3` Construct the circumcircle of a triangle | `Area.TriangleCircumcenterTheorem`, `Area.LocusIntersectionConstruction`, `Ability.ProcedureExecution`, `Ability.VisualArticulation` × Construction methods | Construct perpendicular bisectors of sides, locate their intersection and draw the circle through all vertices. Allow the center to lie outside an obtuse triangle. | `euclidean-construction-drawing` | `euclidean-construction-relations` (G-CO) | `euclidean-construction-drawing` (G-CO) |
| `G-C.A.3` Prove the cyclic-quadrilateral angle property | `Area.CyclicQuadrilateralAngleTheorem`, `Area.InscribedAngleTheorem`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Use the two arcs intercepted by opposite interior angles of a general convex cyclic quadrilateral. Show that together they cover a full circle. Derive supplementarity from the inscribed angle theorem and a complete turn. | `cyclic-quadrilateral-proof` | ＋ `circle-theorem-relations` | `euclidean-theorem-proof` (G-CO) |
| `G-C.A.4` Construct a tangent from an exterior point | `Area.TangentRadiusRelation`, `Area.DiameterAngleTheorem`, `Area.LocusIntersectionConstruction`, `Ability.ProcedureExecution`, `Ability.VisualArticulation` × Construction methods | Join the exterior point to the center and construct the circle on that diameter. Intersect the two circles and draw a requested tangent through a contact point. Mark or justify the right angle to the radius. Either contact is valid. | `euclidean-construction-drawing` | `euclidean-construction-relations` (G-CO) | `euclidean-construction-drawing` (G-CO) |
| `G-C.B.5` Derive arc-length proportionality by similarity | `Area.ArcSectorProportionality`, `Area.SimilarityRelation`, `Area.Dilation`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Hold the angle fixed, map one arc to the other by dilation and track how length and radius scale. Explain why the ratio of the two measurements is constant for that angle. | `arc-sector-relations` | ＋ `arc-sector-measures` | ＋ `arc-similarity-explanation` |
| `G-C.B.5` Define radian measure as the constant of proportionality | `Area.ArcSectorProportionality`, `Scope.RadianScale`, `Ability.ConceptDerivation`, `Ability.TextualArticulation` | Use arc length and radius measured in the same units. Identify their quotient as the angle in radians, explain radius independence and recover one radian when the two lengths are equal. | `arc-sector-relations` | ＋ `arc-sector-measures` | ＋ `radian-definition` |
| `G-C.B.5` Derive the sector area formula | `Area.ArcSectorProportionality`, `Area.CircularSector`, `Area.AreaCalculation`, `Scope.RadianScale`, `Ability.ProcedureDerivation` | Relate the sector’s share of the disk to its share of a full turn. Derive A = (θ/2π)πr² = r²θ/2 with θ in radians. A circular sector, its defining two radii and arc must be visible. | `arc-sector-relations` | ＋ `arc-sector-measures` | ＋ `sector-area-derivation` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 13 | 16 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Circle similarity and theorems.** In the pinned ontology, `Area.Circle`, `Area.Translation`, `Area.Dilation` and `Area.SimilarityRelation` express the constructive proof for arbitrary circles. The named inscribed-, circumscribed- and diameter-angle theorems distinguish different hypotheses. `Area.ChordCenterRelation` expresses the perpendicular-bisector property of a chord. `Area.TangentRadiusRelation` characterizes the tangent by the radius at its contact point.
2. **Construction (C4).** Concurrency of angle bisectors gives the incircle center, and concurrency of perpendicular bisectors gives the circumcircle center. To construct an exterior tangent, the contact point lies on both the given circle and the circle on the exterior-point–center diameter. Each construction applies its theorem and shows the theorem’s configuration, so the theorem label names the result. `Area.LocusIntersectionConstruction` captures the common constructive operation. The rows adopt the construction-method dimension of G-CO.D.12 with its two straightedge-and-compass alternatives. Folding can locate the centers but cannot draw the required circle, so the folding alternative is omitted.
3. **Radians and sectors.** `Area.ArcSectorProportionality` covers both arc length and sector area. The scale-invariance proof fixes the angle and varies radius. The definition of radian measure identifies s/r as that angle’s measure. The area derivation uses the fraction of a turn. `Scope.RadianScale` applies to the latter two tasks where the numerical angle must have radian meaning.
4. **Static evidence.** The learner can draw on the supplied figure. Construction marks and labeled intermediate intersections in the worked image communicate the method. Written arguments with arbitrary radii, angles and side lengths can establish a general theorem.

### Implementation Design Decisions

The cross-domain package `euclidean-construction-drawing` is owned by the G-CO plan and serves G-CO.D.12 and the constructions here. Generate exact Euclidean construction dependencies from given objects and render an annotated construction with its permitted steps and resulting incidences. Use the same registered package definition wherever it is referenced. All construction targets share one view contract: `Ability.ProcedureExecution` and `Ability.VisualArticulation`, crossed with the construction method (C4). The original rows claimed `Ability.SpatialGeneration` without a method, which the shared leaf view cannot also own. A circle-relation description reads a supplied figure, a proof derives a universal result, and a construction produces a new figure. Each learner action uses its designated leaf view. The two *prove* rows, A.1 and the cyclic quadrilateral of A.3, carry `Scope.DirectProof` (C1) and use the shared view `euclidean-theorem-proof` of the G-CO plan on their own generators (C5). The *derive* rows of B.5 keep their Abilities without a proof-method Scope. Package references in the disposition table identify the applicable roles for each competency. A package used on several rows owns the union of the listed roles.

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| `G-C.A.1` Prove all circles are similar | `Area.Circle`, `Area.SimilarityRelation`, `Area.Translation`, `Area.Dilation` | `circle-similarity-relations` generator | Arbitrary centers and radii determine a center-to-center translation and a dilation onto the target circle. |
| `G-C.A.1` Prove all circles are similar | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `euclidean-theorem-proof` view (G-CO) | Ask for a written proof that arbitrary circles map onto each other. |
| `G-C.A.2` Relate a chord to the radius perpendicular to it | `Area.ChordCenterRelation` | `circle-theorem-relations` generator | Chord, midpoint and perpendicular radius satisfy the theorem. |
| `G-C.A.2` Relate a chord to the radius perpendicular to it | `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | `circle-relationship-description` view | Have the learner locate and describe the equal chord segments on the marked diagram. |
| `G-C.A.2` Relate central and inscribed angles | `Area.InscribedAngleTheorem` | `circle-theorem-relations` generator | Vertex, intercepted arc and correctly measured central and inscribed angles correspond. |
| `G-C.A.2` Relate central and inscribed angles | `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | `circle-relationship-description` view | Require a written description of the angle relationship using the indicated arc. |
| `G-C.A.2` Relate central and circumscribed angles | `Area.CircumscribedAngleTheorem` | `circle-theorem-relations` generator | Two contact points and the minor central angle determine the circumscribed angle. |
| `G-C.A.2` Relate central and circumscribed angles | `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | `circle-relationship-description` view | Have the learner find the relevant contact radii and state the angle relationship in writing. |
| `G-C.A.2` Describe the angle subtended by a diameter | `Area.DiameterAngleTheorem` | `circle-theorem-relations` generator | Both chord endpoints lie on a diameter and the third point lies on the circle. |
| `G-C.A.2` Describe the angle subtended by a diameter | `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | `circle-relationship-description` view | Ask the learner to locate the angle subtended by the diameter and describe its measure. |
| `G-C.A.2` Describe the radius–tangent relationship | `Area.TangentRadiusRelation` | `circle-theorem-relations` generator | The tangent meets its contact radius at a right angle. |
| `G-C.A.2` Describe the radius–tangent relationship | `Ability.SpatialInterpretation`, `Ability.TextualArticulation` | `circle-relationship-description` view | Ask the learner to identify the contact radius and describe its angle to the tangent. |
| `G-C.A.3` Construct the incircle of a triangle | `Area.TriangleIncenterTheorem`, `Area.LocusIntersectionConstruction`, `Area.StraightedgeAndCompassConstruction` | `euclidean-construction-relations` generator (G-CO) | Intersecting angle bisectors and a side perpendicular determine equal distances to all sides. |
| `G-C.A.3` Construct the incircle of a triangle | `Ability.ProcedureExecution`, `Ability.VisualArticulation`, `Scope.Compass`, `Scope.Straightedge`, `Scope.DigitalGeometryTool` | `euclidean-construction-drawing` view (G-CO) | Require a constructed incircle with visible bisectors and radius. |
| `G-C.A.3` Construct the circumcircle of a triangle | `Area.TriangleCircumcenterTheorem`, `Area.LocusIntersectionConstruction`, `Area.StraightedgeAndCompassConstruction` | `euclidean-construction-relations` generator (G-CO) | Perpendicular bisectors intersect at equal distance from all vertices. |
| `G-C.A.3` Construct the circumcircle of a triangle | `Ability.ProcedureExecution`, `Ability.VisualArticulation`, `Scope.Compass`, `Scope.Straightedge`, `Scope.DigitalGeometryTool` | `euclidean-construction-drawing` view (G-CO) | Require a constructed circumcircle with retained perpendicular-bisector marks. |
| `G-C.A.3` Prove the cyclic-quadrilateral angle property | `Area.CyclicQuadrilateralAngleTheorem`, `Area.InscribedAngleTheorem` | `circle-theorem-relations` generator | Opposite inscribed angles intercept arcs forming a complete turn. |
| `G-C.A.3` Prove the cyclic-quadrilateral angle property | `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `euclidean-theorem-proof` view (G-CO) | Require the learner to write a proof that opposite angles are supplementary. |
| `G-C.A.4` Construct a tangent from an exterior point | `Area.TangentRadiusRelation`, `Area.DiameterAngleTheorem`, `Area.LocusIntersectionConstruction`, `Area.StraightedgeAndCompassConstruction` | `euclidean-construction-relations` generator (G-CO) | The auxiliary circle meets the given circle at valid tangent-contact points. |
| `G-C.A.4` Construct a tangent from an exterior point | `Ability.ProcedureExecution`, `Ability.VisualArticulation`, `Scope.Compass`, `Scope.Straightedge`, `Scope.DigitalGeometryTool` | `euclidean-construction-drawing` view (G-CO) | Require construction of a valid contact point and the resulting tangent from the external point. |
| `G-C.B.5` Derive arc-length proportionality by similarity | `Area.ArcSectorProportionality`, `Area.SimilarityRelation`, `Area.Dilation` | `arc-sector-measures` generator | Equal central angles and a dilation scale both intercepted arcs and radii. |
| `G-C.B.5` Derive arc-length proportionality by similarity | `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | `arc-similarity-explanation` view | Require a written similarity argument for proportionality at fixed angle. |
| `G-C.B.5` Define radian measure as the constant of proportionality | `Area.ArcSectorProportionality`, `Scope.RadianScale` | `arc-sector-measures` generator | Arc length and radius share a unit and their quotient determines the radian angle. |
| `G-C.B.5` Define radian measure as the constant of proportionality | `Ability.ConceptDerivation`, `Ability.TextualArticulation` | `radian-definition` view | Have the learner infer and state the ratio definition, including the unit-angle case. |
| `G-C.B.5` Derive the sector area formula | `Area.ArcSectorProportionality`, `Area.CircularSector`, `Area.AreaCalculation`, `Scope.RadianScale` | `arc-sector-measures` generator | The sector and disk share a radius, and the radian central angle determines the sector’s share of the total area. |
| `G-C.B.5` Derive the sector area formula | `Ability.ProcedureDerivation` | `sector-area-derivation` view | Ask the learner to derive the formula from the disk area and the fraction of a turn. |

#### Expected Active Matches

The original plan reported no production pairs for its implementation permutations under ontology 0.39.0. The matcher was not re-run after the label changes of this revision (C1 and C4). No active generator/view pair additions or removals are expected. Recheck each TODO in the matching diff after authoring.

#### Matching-Diff Review

1. Check the Grade 7 circle-measure and area–circumference derivation pairs. Their payloads support a whole circle’s measures. They omit the angle parameter, intercepted arc and radian relationship needed for G-C.B.5.
2. Compare the elementary measured-figure drawing leaf with A.3 and A.4. Drawing a circle of a provided size cannot determine a center from bisectors or determine a new point of tangency from the exterior point. After C4 both claim `Ability.VisualArticulation` with tool Scopes, so the theorem labels and `Area.LocusIntersectionConstruction` are what keep them apart.
3. Check Grade 8’s transformation-criterion and sequence views against A.1. Their triangular examples and supplied transformations do not ask for a proof about arbitrary circles. A.2’s theorem-description leaves need the precise incidences on a diagram.
4. The two proof rows carry `Scope.DirectProof`. Confirm that no view admitting an informal argument matches them.

#### Distinctness Review

- Compare A.2’s central–inscribed angle theorem with its diameter case. A general intercepted arc and a diameter make distinct mathematical guarantees. The cyclic-quadrilateral proof combines two intercepted arcs and derives a result about opposite vertices.
- Compare identifying a tangent-radius right angle with actually constructing a tangent from an exterior point. Compare the incircle, circumcircle, and G-CO’s construction of a regular polygon on a given circle. Each begins with different objects and requests a different construction.
- The B.5 tasks share the same family of formulas. The invariant arc-to-radius ratio, its interpretation as a radian angle, and the area of a sector give different conclusions. A.1 proves circle similarity for arbitrary circles, while B.5 uses similarity to prove a metric relationship for arcs.
- The radian definition of B.5 is adjacent to F-TF.A.1, which interprets radian measure as arc length on the unit circle. The definitions stay distinct, both carry `Scope.RadianScale`, and they share no module.
- The circumcircle construction contains the perpendicular-bisector construction of G-CO.D.12. The incircle construction contains an angle bisection, which stays an ontology TODO there. Each target is labelled by its own result (C4).
- Review the generated `target-distinctness.md` before accepting the target files. These are predictions.

## Open Questions

1. Should the incircle, circumcircle and tangent constructions keep their theorem labels under C4, the convention that also decides the perpendicular bisector of G-CO.D.12?
