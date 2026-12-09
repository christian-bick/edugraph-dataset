import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
import type {BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence} from '../../types/ml-engine.ts';

const deriveCircleEquationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.CoordinateDistance, Area.PythagoreanTheorem, Area.Equation,
        Scope.CartesianCoordinateSystem, Scope.TwoVariables, Ability.ProcedureDerivation
    ]);

const recoverCircleCenterRadiusBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.CompletingSquare, Area.Equation, Scope.CartesianCoordinateSystem,
        Ability.ProcedureExecution
    ]);

const deriveParabolaEquationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Parabola, Area.ConicFocus, Area.ConicDirectrix, Area.Equation, Scope.CartesianCoordinateSystem, Scope.TwoVariables,
        Ability.ProcedureDerivation
    ]);

const deriveEllipseEquationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Ellipse, Area.ConicFocus, Area.CoordinateDistance, Area.Equation,
        Scope.CartesianCoordinateSystem, Scope.TwoVariables, Ability.ProcedureDerivation
    ]);

const deriveHyperbolaEquationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Hyperbola, Area.ConicFocus, Area.CoordinateDistance, Area.Equation,
        Scope.CartesianCoordinateSystem, Scope.TwoVariables, Ability.ProcedureDerivation
    ]);

const proveCoordinateGeometryClaimsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.CartesianCoordinateSystem, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ])
    .applyLabelVariants([
        [Area.Rectangle, Area.CoordinateDistance],
        [Area.Circle, Area.CoordinateDistance],
        [Area.Parallelogram, Area.MidpointCalculation]
    ]);

const proveSlopeCriteriaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Slope, Scope.CartesianCoordinateSystem, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ])
    .applyLabelVariants([
        [Area.ParallelismRelation],
        [Area.PerpendicularityRelation]
    ]);

const useSlopeCriteriaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Slope, Scope.CartesianCoordinateSystem, Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.ParallelismRelation],
        [Area.PerpendicularityRelation]
    ]);

const divideDirectedSegmentBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.LineSegment, Area.OrderedCoordinatePair, Area.ProportionalScaling,
        Scope.CartesianCoordinateSystem, Scope.ProportionalShares, Ability.ProcedureExecution
    ]);

const computeCoordinatePerimeterBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Polygon, Area.PerimeterCalculation, Area.CoordinateDistance, Scope.CartesianCoordinateSystem,
        Ability.ProcedureExecution
    ]);

const computeCoordinateAreaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AreaCalculation, Scope.CartesianCoordinateSystem, Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.Triangle],
        [Area.Rectangle]
    ]);

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'G-GPE.A.1-derive-circle-equation', deriveCircleEquationBuilder,
        'Seek all coordinate pairs (x, y) on the circle. For a variable point P, use coordinate displacements from (h,k) as legs and fixed r as hypotenuse. Obtain (x−h)²+(y−k)²=r² and explain why it characterizes the locus.'
    ),
    ...toTargets(
        'G-GPE.A.1-recover-circle-center-radius', recoverCircleCenterRadiusBuilder,
        'Given an expanded equation representing a real circle of positive radius, normalize its leading coefficient if needed, complete both squares, then give the signed center coordinates and positive radius.'
    ),
    ...toTargets(
        'G-GPE.A.2-derive-parabola-equation', deriveParabolaEquationBuilder,
        'Mark a focus off the directrix. Ask for the equation satisfied by all coordinate pairs (x, y) of the locus. Equate distance to the focus with perpendicular distance to the directrix for an arbitrary point. Obtain the equation and explain why each solution has that property. Include different axis orientations.'
    ),
    ...toTargets(
        'G-GPE.A.3-derive-ellipse-equation', deriveEllipseEquationBuilder,
        'Supply foci and a constant sum greater than focal separation. Ask for the equation satisfied by all coordinate pairs (x, y) of the locus. Write both distances, derive the equation with reversible steps or check extraneous solutions, and recover the original constant-sum locus.'
    ),
    ...toTargets(
        'G-GPE.A.3-derive-hyperbola-equation', deriveHyperbolaEquationBuilder,
        'Supply distinct foci and a positive constant smaller than focal separation. Ask for the equation satisfied by all coordinate pairs (x, y) of the locus. Derive the locus from the absolute difference, keep both branches and explain any squaring restrictions.'
    ),
    ...toTargets(
        'G-GPE.B.4-prove-coordinate-geometry-claims', proveCoordinateGeometryClaimsBuilder,
        'Use exact coordinates to decide a rectangle or circle-membership claim about specified points. Explain in words how the algebra settles the claim, identifying a failed necessary condition when the answer is negative. For the general parallelogram result, use symbolic vertices to prove that the diagonals have the same midpoint.'
    ),
    ...toTargets(
        'G-GPE.B.5-prove-slope-criteria', proveSlopeCriteriaBuilder,
        'Establish both directions for distinct lines using general directions or slope triangles. Handle vertical parallels, horizontal/vertical perpendiculars and the domain of the negative-reciprocal rule explicitly.'
    ),
    ...toTargets(
        'G-GPE.B.5-use-slope-criteria', useSlopeCriteriaBuilder,
        'Impose the required relation on a line through a given point, form an equation and check incidence and direction. Also allow determinations of whether specified lines have the required relation.'
    ),
    ...toTargets(
        'G-GPE.B.6-divide-directed-segment', divideDirectedSegmentBuilder,
        'Show ordered endpoints A,B, and AP:PB=m:n for positive m,n. Obtain P = A + (m/(m+n)) · (B−A). Verify internal division, unequal ratios and direction reversal.'
    ),
    ...toTargets(
        'G-GPE.B.7-compute-coordinate-perimeter', computeCoordinatePerimeterBuilder,
        'Recover all edge lengths of a simple polygon from its ordered coordinates, including slanted edges and the closing edge. Sum and report length units.'
    ),
    ...toTargets(
        'G-GPE.B.7-compute-coordinate-area', computeCoordinateAreaBuilder,
        'Derive the needed dimensions or signed coordinate products from the vertices and report area in square units. Include rotated rectangles and triangles whose vertical altitude falls outside the base segment.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
