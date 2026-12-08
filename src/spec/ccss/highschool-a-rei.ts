import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos,
    toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

const matrixTechnology = [[], [Scope.DigitalAlgebraTool]];

const solveRationalAffineEquationsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Scope.SingleVariable,
        Scope.RationalNumbers, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.ExpressionOnOneSide], [Scope.ExpressionOnBothSides]])
    .applyLabelVariants([
        [],
        [Area.DistributingLinearCombinations],
        [Area.CollectingLinearTerms],
        [Area.DistributingLinearCombinations, Area.CollectingLinearTerms]
    ]);

const solveLinearSystemsExactlyBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SystemOfEquations, Area.SystemSolving, Area.LinearSystemSolutionSet,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.SystemSubstitution], [Area.SystemElimination]]);

const approximateLinearSystemsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SystemOfEquations, Area.LinearSystemSolutionSet, Area.IntersectionRelation,
    Area.NumericApproximation, Area.LineGraphing, Scope.CartesianCoordinateSystem,
    Ability.VisualArticulation
]);

const explainEquationStepsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EquationSolving, Area.ConstraintTransformationLogic, Ability.ProcedureUnderstanding
]);

const justifySolutionMethodBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EquationSolving, Area.ConstraintTransformationLogic, Scope.DirectProof,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const solveRationalEquationsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EquationSolving, Area.RationalExpressionDependence, Scope.ClearingDenominators,
    Scope.SingleVariable, Ability.ProcedureExecution
]);

const solveRadicalEquationsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.EquationSolving, Area.Radicand, Area.Root, Scope.SingleVariable,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Scope.SquaringBothSides]]);

const constructExtraneousSolutionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ConstraintTransformationLogic, Area.RelationSatisfaction, Scope.SingleVariable,
        Scope.ConstructedCaseEvidence, Ability.ConceptSpecification, Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants([
        [Area.RationalExpressionDependence, Scope.ClearingDenominators],
        [Area.Radicand, Scope.SquaringBothSides]
    ]);

const solveLinearEquationsWithParametersBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AffineExpressionDependence, Area.EquationSolving, Area.Coefficient, Area.Parameter,
    Scope.SingleVariable, Ability.ProcedureExecution
]);

const solveLinearInequalitiesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AffineExpressionDependence, Area.InequalitySolving, Scope.SingleVariable,
    Ability.ProcedureExecution
]);

const transformByCompletingSquareBuilder = new DatasetPermutationBuilder().addLabels([
    Area.QuadraticExpressionDependence, Area.CompletingSquare, Area.ConstraintTransformationLogic,
    Scope.SingleVariable, Ability.ProcedureExecution
]);

const deriveQuadraticFormulaBuilder = new DatasetPermutationBuilder().addLabels([
    Area.QuadraticExpressionDependence, Area.CompletingSquare, Area.QuadraticFormula, Area.Parameter,
    Scope.SingleVariable, Ability.ProcedureDerivation
]);

const selectAndSolveQuadraticBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.QuadraticExpressionDependence, Area.EquationSolving, Scope.SingleVariable,
        Ability.ProcedureApplicability
    ])
    .applyLabelVariants([
        [Ability.LogicalInference],
        [Area.Root, Ability.ProcedureExecution],
        [Area.CompletingSquare, Ability.ProcedureExecution],
        [Area.QuadraticFormula, Ability.ProcedureExecution],
        [Area.AlgebraicFactorization, Ability.ProcedureExecution]
    ]);

const identifyNonrealQuadraticRootsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.QuadraticFormula, Area.ComplexNumberStructure, Scope.SingleVariable,
    Ability.ConceptClassification
]);

const writeComplexQuadraticRootsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.QuadraticExpressionDependence, Area.EquationSolving, Area.ComplexNumberStructure,
    Scope.ComplexNumbers, Scope.SingleVariable, Ability.ProcedureExecution
]);

const mixedSystemLabels = [
    Area.SystemOfEquations, Area.SystemSolving, Area.AffineExpressionDependence,
    Area.QuadraticExpressionDependence, Scope.TwoVariables
];

const solveMixedSystemAlgebraicallyBuilder = new DatasetPermutationBuilder().addLabels([
    ...mixedSystemLabels, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
]);

const solveMixedSystemGraphicallyBuilder = new DatasetPermutationBuilder().addLabels([
    ...mixedSystemLabels, Area.IntersectionRelation, Scope.CartesianCoordinateSystem,
    Scope.GraphicalAlgebraicRepresentation, Ability.VisualArticulation
]);

const proveEquationReplacementBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SystemOfEquations, Area.SolutionSet, Area.ConstraintTransformationLogic, Area.SystemRewriting,
    Scope.DirectProof, Ability.DeductiveReasoning
]);

const encodeMatrixEquationBuilder = new DatasetPermutationBuilder().addLabels([
    Scope.MultipleVariables, Area.SystemOfEquations, Area.MatrixSystemRepresentation, Area.MatrixNotation,
    Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
]);

const findMatrixInverseBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.MatrixInverse, Area.MatrixNotation, Ability.ProcedureExecution
    ])
    .applyLabelVariants(matrixTechnology);

const solveByMatrixInverseBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.MultipleVariables, Area.MatrixInverse, Area.MatrixSystemRepresentation, Area.SystemSolving,
        Area.LinearSystemSolutionSet, Area.MatrixNotation, Ability.ProcedureExecution
    ])
    .applyLabelVariants(matrixTechnology);

const interpretEquationLocusBuilder = new DatasetPermutationBuilder().addLabels([
    Scope.TwoVariables, Area.Equation, Area.SolutionSet, Area.RelationSatisfaction, Area.OrderedCoordinatePair,
    Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.Interpretation,
    Ability.VisualReception
]);

const explainIntersectionAbscissasBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.Equation, Area.RelationSatisfaction, Area.IntersectionRelation,
    Area.OrderedCoordinatePair, Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
    Ability.VisualReception, Ability.DeductiveReasoning
]);

const approximateFunctionEqualityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.EquationSolving, Area.NumericApproximation, Scope.SingleVariable,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem],
        [Scope.TabularAlgebraicRepresentation],
        []
    ]);

const graphLinearInequalityBuilder = new DatasetPermutationBuilder().addLabels([
    Scope.TwoVariables, Area.AffineExpressionDependence, Area.InequalitySolving, Area.OrderedCoordinatePair,
    Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.VisualArticulation
]);

const graphSystemOfLinearInequalitiesBuilder = new DatasetPermutationBuilder().addLabels([
    Scope.TwoVariables, Area.AffineExpressionDependence, Area.SystemOfInequalities, Area.SystemSolving,
    Area.SetIntersection, Area.OrderedCoordinatePair, Scope.CartesianCoordinateSystem,
    Scope.GraphicalAlgebraicRepresentation, Ability.VisualArticulation
]);

const equationSolutionReasoningImplementation = defineImplementationPackage({
    id: 'equation-solution-reasoning',
    description: 'Justify the transformations used in an equation-solving method.',
    generators: [
        {module: 'single-variable-affine-equations', strategy: 'expand'}
    ],
    views: [
        {module: 'equation-step-explanation', strategy: 'new'},
        {module: 'equation-method-justification', strategy: 'new'}
    ]
});

const restrictedDomainEquationsImplementation = defineImplementationPackage({
    id: 'restricted-domain-equations',
    description: 'Solve rational or radical equations and demonstrate how extraneous solutions'
        + ' arise.',
    generators: [
        {module: 'restricted-domain-equations', strategy: 'new'}
    ],
    views: [
        {module: 'restricted-equation-solve', strategy: 'new'},
        {module: 'extraneous-solution-example', strategy: 'new'}
    ]
});

const univariateAffineSolutionSetsImplementation = defineImplementationPackage({
    id: 'univariate-affine-solution-sets',
    description: 'Determine solution sets for parameterized linear equations and affine'
        + ' inequalities.',
    generators: [
        {module: 'single-variable-affine-equations', strategy: 'expand'},
        {module: 'algebra-inequalities', strategy: 'expand'}
    ],
    views: [
        {module: 'parameterized-linear-equation-solve', strategy: 'new'},
        {module: 'affine-inequality-solve', strategy: 'new'}
    ]
});

const quadraticEquationMethodsImplementation = defineImplementationPackage({
    id: 'quadratic-equation-methods',
    description: 'Derive and apply methods for quadratic equations. Compare the inspection and'
        + ' calculation prompts: they can share the method-selection view when both ask learners'
        + ' to choose a method, justify it and report all roots.',
    generators: [
        {module: 'quadratic-equations', strategy: 'new'}
    ],
    views: [
        {module: 'quadratic-square-form', strategy: 'new'},
        {module: 'quadratic-formula-derivation', strategy: 'new'},
        {module: 'quadratic-method-solve', strategy: 'new'},
        {module: 'quadratic-root-classification', strategy: 'new'},
        {module: 'quadratic-complex-roots', strategy: 'new'}
    ]
});

const mixedLinearQuadraticSystemsImplementation = defineImplementationPackage({
    id: 'mixed-linear-quadratic-systems',
    description: 'Solve simultaneous affine and quadratic equations in the plane. Reuse the'
        + ' G-GPE conic equation type for circles.',
    generators: [
        {module: 'mixed-linear-quadratic-systems', strategy: 'new'}
    ],
    views: [
        {module: 'mixed-system-algebraic-solve', strategy: 'new'},
        {module: 'mixed-system-graphical-solve', strategy: 'new'}
    ]
});

const systemEquationReplacementImplementation = defineImplementationPackage({
    id: 'system-equation-replacement',
    description: 'Prove the equivalence of a system under a reversible equation replacement.',
    generators: [
        {module: 'equation-system-transformations', strategy: 'new'}
    ],
    views: [
        {module: 'system-replacement-proof', strategy: 'new'}
    ]
});

const linearSystemMatrixAlgebraImplementation = defineImplementationPackage({
    id: 'linear-system-matrix-algebra',
    description: 'Encode linear systems in matrix form, find inverses and use them to solve'
        + ' systems.',
    generators: [
        {module: 'matrix-linear-systems', strategy: 'new'},
        {module: 'square-matrix-invertibility', strategy: 'reuse'}
    ],
    views: [
        {module: 'linear-system-matrix-form', strategy: 'new'},
        {module: 'matrix-inverse-computation', strategy: 'new'},
        {module: 'inverse-system-solve', strategy: 'new'}
    ]
});

const planeEquationLociImplementation = defineImplementationPackage({
    id: 'plane-equation-loci',
    description: 'Explain how the points on the graph of a bivariate equation constitute its'
        + ' solution set.',
    generators: [
        {module: 'plane-equation-loci', strategy: 'new'}
    ],
    views: [
        {module: 'equation-graph-solution-set', strategy: 'new'}
    ]
});

const functionEqualityIntersectionsImplementation = defineImplementationPackage({
    id: 'function-equality-intersections',
    description: 'Relate graph intersections to equal-output inputs and approximate solutions on a'
        + ' specified domain.',
    generators: [
        {module: 'function-intersections', strategy: 'new'}
    ],
    views: [
        {module: 'function-intersection-explanation', strategy: 'new'},
        {module: 'function-equality-approximation', strategy: 'new'}
    ]
});

const planarInequalityGraphsImplementation = defineImplementationPackage({
    id: 'planar-inequality-graphs',
    description: 'Graph the solution half-planes of linear inequalities and their joint feasible'
        + ' region.',
    generators: [
        {module: 'planar-linear-inequalities', strategy: 'new'}
    ],
    views: [
        {module: 'inequality-solution-region-graph', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'A-REI.B.3-solve-rational-affine-equations',
        solveRationalAffineEquationsBuilder,
        'Show the original equation with its given rational coefficients, including negative and'
        + ' fractional values across draws. Require the selected simplifications, equality-preserving'
        + ' steps and a check of the solution in the original equation.'
    ),
    ...toTargets(
        'A-REI.C.6-solve-linear-systems-exactly',
        solveLinearSystemsExactlyBuilder,
        'Solve the displayed pair by substitution or elimination with exact coefficients. Show'
        + ' equivalent work and verify the ordered pair, or identify an empty or infinite joint'
        + ' solution set. Preserve fractional answers exactly.'
    ),
    ...toTargets(
        'A-REI.C.6-approximate-linear-systems',
        approximateLinearSystemsBuilder,
        'Draw both lines from their equations on common scaled axes and estimate the intersection as'
        + ' an ordered pair to the precision the grid allows. Include intersections off the grid.'
    )
];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'A-REI.C.7-solve-mixed-system-algebraically',
        solveMixedSystemAlgebraicallyBuilder,
        mixedLinearQuadraticSystemsImplementation,
        'Find every real ordered pair satisfying one line and one quadratic equation. Substitute or'
        + ' eliminate, solve the resulting polynomial and check the candidates in both original equations.'
    ),
    ...toImplementationTodos(
        'A-REI.C.7-solve-mixed-system-graphically',
        solveMixedSystemGraphicallyBuilder,
        mixedLinearQuadraticSystemsImplementation,
        'Graph the line and quadratic locus on common axes and identify the complete intersection.'
        + ' Include a secant, a tangent and a disjoint line, and allow vertical lines or a circle.'
    ),
    ...toImplementationTodos(
        'A-REI.A.1-explain-equation-steps',
        explainEquationStepsBuilder,
        equationSolutionReasoningImplementation,
        'Start by assuming a solution of a displayed simple equation. For each adjacent pair of'
        + ' lines, ask which operation on equal quantities warrants the next equality and under what'
        + ' condition.'
    ),
    ...toImplementationTodos(
        'A-REI.A.1-justify-solution-method',
        justifySolutionMethodBuilder,
        equationSolutionReasoningImplementation,
        'Give the premises of a simple equation-solving method. Ask the learner to explain in words'
        + ' why each implication holds starting from an assumed solution, with any needed nonzero'
        + ' conditions and a converse or original-equation check establishing sufficiency.'
    ),
    ...toImplementationTodos(
        'A-REI.A.2-solve-rational-equations',
        solveRationalEquationsBuilder,
        restrictedDomainEquationsImplementation,
        'Use a variable denominator. Record the excluded inputs, clear the denominators on the'
        + ' allowed domain and verify all surviving candidates in the original equation.'
    ),
    ...toImplementationTodos(
        'A-REI.A.2-solve-radical-equations',
        solveRadicalEquationsBuilder,
        restrictedDomainEquationsImplementation,
        'Place the unknown under a radical, state the real domain and solve for all original'
        + ' solutions. Distinguish an even root’s sign condition from an odd root. The optional profile'
        + ' squares both sides explicitly.'
    ),
    ...toImplementationTodos(
        'A-REI.A.2-construct-extraneous-solutions',
        constructExtraneousSolutionsBuilder,
        restrictedDomainEquationsImplementation,
        'Ask for an original equation and a transformed equation with a new candidate. Require a'
        + ' witness that satisfies the new equation and fails the old one or its domain. For example,'
        + ' squaring √x = −1 admits the false candidate x = 1.'
    ),
    ...toImplementationTodos(
        'A-REI.B.3-solve-linear-equations-with-parameters',
        solveLinearEquationsWithParametersBuilder,
        univariateAffineSolutionSetsImplementation,
        'Show the designated unknown separately from the fixed coefficients. Solve a symbolic family'
        + ' such as ax + b = cx + d. Cover unique, empty and all-real solution sets, including a = c.'
    ),
    ...toImplementationTodos(
        'A-REI.B.3-solve-linear-inequalities',
        solveLinearInequalitiesBuilder,
        univariateAffineSolutionSetsImplementation,
        'Supply strict and non-strict inequalities, including both-side, negative-pivot and'
        + ' zero-residual cases. Show the real solution interval, full line or empty set and justify'
        + ' reversal when dividing by a negative.'
    ),
    ...toImplementationTodos(
        'A-REI.B.4a-transform-by-completing-square',
        transformByCompletingSquareBuilder,
        quadraticEquationMethodsImplementation,
        'Start from ax² + bx + c = 0 with a ≠ 0, including nonmonic examples. Normalize and complete'
        + ' the square on both sides to produce (x − p)² = q with the same roots.'
    ),
    ...toImplementationTodos(
        'A-REI.B.4a-derive-quadratic-formula',
        deriveQuadraticFormulaBuilder,
        quadraticEquationMethodsImplementation,
        'Use general coefficients with a ≠ 0. Derive (2ax + b)² = b² − 4ac or equivalent, take both'
        + ' square roots in the stated number system and isolate x.'
    ),
    ...toImplementationTodos(
        'A-REI.B.4b-select-and-solve-quadratic',
        selectAndSolveQuadraticBuilder,
        quadraticEquationMethodsImplementation,
        'Ask which method suits the given form and why, then find every root. Include immediately'
        + ' recognizable squares, isolated square terms, nonmonic forms, factorable products and a'
        + ' general form where the formula is efficient.'
    ),
    ...toImplementationTodos(
        'A-REI.B.4b-identify-nonreal-quadratic-roots',
        identifyNonrealQuadraticRootsBuilder,
        quadraticEquationMethodsImplementation,
        'Give real coefficients and show or require the sign of b² − 4ac. Distinguish negative, zero'
        + ' and positive discriminants and identify when the roots have a nonzero imaginary part.'
    ),
    ...toImplementationTodos(
        'A-REI.B.4b-write-complex-quadratic-roots',
        writeComplexQuadraticRootsBuilder,
        quadraticEquationMethodsImplementation,
        'From a real quadratic with negative discriminant, solve the equation and give both roots in'
        + ' rectangular form with real components, for example 2 ± 3i. Include nonunit leading'
        + ' coefficients.'
    ),
    ...toImplementationTodos(
        'A-REI.C.5-prove-equation-replacement',
        proveEquationReplacementBuilder,
        systemEquationReplacementImplementation,
        'Show E₁ and E₂ in two variables, keep E₁, and replace E₂ by E₂ + kE₁, treating equations as'
        + ' equalities of residuals to zero. Prove both inclusions for an arbitrary assignment by'
        + ' adding and subtracting kE₁. Two valid symbolic implications suffice.'
    ),
    ...toImplementationTodos(
        'A-REI.C.8-encode-matrix-equation',
        encodeMatrixEquationBuilder,
        linearSystemMatrixAlgebraImplementation,
        'Give a linear system with at least two scalar unknowns and ask for Ax = b in a stated order. Preserve'
        + ' coefficients, including zeros, and right-hand sides. Verify by expanding a row.'
    ),
    ...toImplementationTodos(
        'A-REI.C.9-find-matrix-inverse',
        findMatrixInverseBuilder,
        linearSystemMatrixAlgebraImplementation,
        'Use a square coefficient matrix. Verify an inverse against I or exhibit singularity. For'
        + ' matrices of order at least three, display the actual symbolic computation input and'
        + ' resulting entries or singularity message.'
    ),
    ...toImplementationTodos(
        'A-REI.C.9-solve-by-matrix-inverse',
        solveByMatrixInverseBuilder,
        linearSystemMatrixAlgebraImplementation,
        'Supply an invertible A of order at least two and b. Find the unknowns from A⁻¹b and check Ax = b. For order'
        + ' at least three use a visible CAS input and result, including the matrix dimensions.'
    ),
    ...toImplementationTodos(
        'A-REI.D.10-interpret-equation-locus',
        interpretEquationLocusBuilder,
        planeEquationLociImplementation,
        'Link a scaled plot to its equation and test on-curve and off-curve ordered pairs. Explain'
        + ' both directions for every point in the shown plane and continuation outside the window.'
        + ' Include vertical lines and curves such as a circle.'
    ),
    ...toImplementationTodos(
        'A-REI.D.11-explain-intersection-abscissas',
        explainIntersectionAbscissasBuilder,
        functionEqualityIntersectionsImplementation,
        'Use two labeled graphs on a shared domain. Explain why a common point gives equal outputs'
        + ' at its abscissa and why any solution supplies the common point (x, f(x)). Handle multiple'
        + ' intersections and excluded inputs.'
    ),
    ...toImplementationTodos(
        'A-REI.D.11-approximate-function-equality',
        approximateFunctionEqualityBuilder,
        functionEqualityIntersectionsImplementation,
        'Given f, g, a shared interval and a precision, refine estimates of the x-values of equal'
        + ' outputs. Show the graph window, adjacent table values or successive approximations. Include'
        + ' touching roots, multiple intersections and rational poles where a sign change need not mark'
        + ' a root.'
    ),
    ...toImplementationTodos(
        'A-REI.D.12-graph-linear-inequality',
        graphLinearInequalityBuilder,
        planarInequalityGraphsImplementation,
        'Require the boundary line, a test point or equivalent sign argument, the correct shaded'
        + ' side and dashed versus solid boundary as appropriate. Include vertical as well as sloped'
        + ' boundaries.'
    ),
    ...toImplementationTodos(
        'A-REI.D.12-graph-system-of-linear-inequalities',
        graphSystemOfLinearInequalitiesBuilder,
        planarInequalityGraphsImplementation,
        'Plot each linear boundary and its admissible side. Mark precisely the set satisfying all'
        + ' inequalities, with strict edges excluded, and allow empty and unbounded feasible regions.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: ['A-REI.B.3-solve-rational-affine-equations', '8.EE.C.7b-solve-rational-affine-equations'],
        reason: 'Both solve a supplied one-variable affine equation with given rational'
            + ' coefficients. They use the same side and simplification profiles and require a checked'
            + ' solution. Letter-coefficient equations and inequalities are separate B.3 competencies.'
    },
    {
        targets: ['A-REI.C.6-solve-linear-systems-exactly', '8.EE.C.8b-solve-linear-systems-algebraically'],
        reason: 'Both require solving a pair of linear equations in two variables exactly by'
            + ' substitution or elimination and reporting the complete joint solution set. The leaf'
            + ' focuses on pairs. Matrix methods for larger systems are separate definitions under'
            + ' A-REI.C.8 and C.9, and solving by inspection stays a separate Grade 8 definition.'
    },
    {
        targets: ['A-REI.C.6-approximate-linear-systems', '8.EE.C.8b-estimate-linear-systems-graphically'],
        reason: 'Both require graphing the two lines and estimating their common point to the'
            + ' precision of the grid. The leaf names graphs as its example of approximate solving.'
    }
];
