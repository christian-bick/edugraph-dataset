import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos
} from '../../lib/dataset-permutation-builder.ts';
import type {BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence} from '../../types/ml-engine.ts';

const coordinateConicEquationsImplementation = defineImplementationPackage({
    id: 'coordinate-conic-equations',
    description: 'Derive conic equations from their defining loci and recover circle parameters by completing the square.',
    generators: [
        {module: 'coordinate-conic-relations', strategy: 'new'}
    ],
    views: [
        {module: 'conic-equation-derivation', strategy: 'new'},
        {module: 'circle-equation-parameter-recovery', strategy: 'new'}
    ]
});

const algebraicCoordinateProofsImplementation = defineImplementationPackage({
    id: 'algebraic-coordinate-proofs',
    description: 'Construct coordinate arguments for rectangle, circle and parallelogram claims.',
    generators: [
        {module: 'coordinate-figure-proof-relations', strategy: 'new'}
    ],
    views: [
        {module: 'coordinate-figure-proof', strategy: 'new'}
    ]
});

const coordinateLineCriteriaImplementation = defineImplementationPackage({
    id: 'coordinate-line-criteria',
    description: 'Prove and apply slope criteria for parallel and perpendicular lines, including vertical lines.',
    generators: [
        {module: 'coordinate-line-relations', strategy: 'new'}
    ],
    views: [
        {module: 'euclidean-theorem-proof', strategy: 'reuse'},
        {module: 'slope-criterion-application', strategy: 'new'}
    ]
});

const coordinateSegmentDivisionImplementation = defineImplementationPackage({
    id: 'coordinate-segment-division',
    description: 'Locate a point dividing a directed coordinate segment in a specified ratio.',
    generators: [
        {module: 'directed-segment-ratios', strategy: 'new'}
    ],
    views: [
        {module: 'coordinate-segment-division', strategy: 'new'}
    ]
});

const coordinatePolygonMeasuresImplementation = defineImplementationPackage({
    id: 'coordinate-polygon-measures',
    description: 'Determine perimeter and area from ordered polygon vertices.',
    generators: [
        {module: 'coordinate-polygon-measures', strategy: 'new'}
    ],
    views: [
        {module: 'coordinate-polygon-measurement', strategy: 'new'}
    ]
});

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

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'G-GPE.A.1-derive-circle-equation', deriveCircleEquationBuilder,
        coordinateConicEquationsImplementation,
        'Seek all coordinate pairs (x, y) on the circle. For a variable point P, use coordinate displacements from (h,k) as legs and fixed r as hypotenuse. Obtain (x−h)²+(y−k)²=r² and explain why it characterizes the locus.'
    ),
    ...toImplementationTodos(
        'G-GPE.A.1-recover-circle-center-radius', recoverCircleCenterRadiusBuilder,
        coordinateConicEquationsImplementation,
        'Given an expanded equation representing a real circle of positive radius, normalize its leading coefficient if needed, complete both squares, then give the signed center coordinates and positive radius.'
    ),
    ...toImplementationTodos(
        'G-GPE.A.2-derive-parabola-equation', deriveParabolaEquationBuilder,
        coordinateConicEquationsImplementation,
        'Mark a focus off the directrix. Ask for the equation satisfied by all coordinate pairs (x, y) of the locus. Equate distance to the focus with perpendicular distance to the directrix for an arbitrary point. Obtain the equation and explain why each solution has that property. Include different axis orientations.'
    ),
    ...toImplementationTodos(
        'G-GPE.A.3-derive-ellipse-equation', deriveEllipseEquationBuilder,
        coordinateConicEquationsImplementation,
        'Supply foci and a constant sum greater than focal separation. Ask for the equation satisfied by all coordinate pairs (x, y) of the locus. Write both distances, derive the equation with reversible steps or check extraneous solutions, and recover the original constant-sum locus.'
    ),
    ...toImplementationTodos(
        'G-GPE.A.3-derive-hyperbola-equation', deriveHyperbolaEquationBuilder,
        coordinateConicEquationsImplementation,
        'Supply distinct foci and a positive constant smaller than focal separation. Ask for the equation satisfied by all coordinate pairs (x, y) of the locus. Derive the locus from the absolute difference, keep both branches and explain any squaring restrictions.'
    ),
    ...toImplementationTodos(
        'G-GPE.B.4-prove-coordinate-geometry-claims', proveCoordinateGeometryClaimsBuilder,
        algebraicCoordinateProofsImplementation,
        'Use exact coordinates to decide a rectangle or circle-membership claim about specified points. Explain in words how the algebra settles the claim, identifying a failed necessary condition when the answer is negative. For the general parallelogram result, use symbolic vertices to prove that the diagonals have the same midpoint.'
    ),
    ...toImplementationTodos(
        'G-GPE.B.5-prove-slope-criteria', proveSlopeCriteriaBuilder,
        coordinateLineCriteriaImplementation,
        'Establish both directions for distinct lines using general directions or slope triangles. Handle vertical parallels, horizontal/vertical perpendiculars and the domain of the negative-reciprocal rule explicitly.'
    ),
    ...toImplementationTodos(
        'G-GPE.B.5-use-slope-criteria', useSlopeCriteriaBuilder,
        coordinateLineCriteriaImplementation,
        'Impose the required relation on a line through a given point, form an equation and check incidence and direction. Also allow determinations of whether specified lines have the required relation.'
    ),
    ...toImplementationTodos(
        'G-GPE.B.6-divide-directed-segment', divideDirectedSegmentBuilder,
        coordinateSegmentDivisionImplementation,
        'Show ordered endpoints A,B, and AP:PB=m:n for positive m,n. Obtain P = A + (m/(m+n)) · (B−A). Verify internal division, unequal ratios and direction reversal.'
    ),
    ...toImplementationTodos(
        'G-GPE.B.7-compute-coordinate-perimeter', computeCoordinatePerimeterBuilder,
        coordinatePolygonMeasuresImplementation,
        'Recover all edge lengths of a simple polygon from its ordered coordinates, including slanted edges and the closing edge. Sum and report length units.'
    ),
    ...toImplementationTodos(
        'G-GPE.B.7-compute-coordinate-area', computeCoordinateAreaBuilder,
        coordinatePolygonMeasuresImplementation,
        'Derive the needed dimensions or signed coordinate products from the vertices and report area in square units. Include rotated rectangles and triangles whose vertical altitude falls outside the base segment.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
