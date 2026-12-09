import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

const trigonometricFunctions = [[Area.Sine], [Area.Cosine], [Area.Tangent]];

const interpretRadianMeasureBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Angle, Area.Arc, Area.Circle, Scope.RadianScale, Ability.Interpretation
]);

const extendTrigonometricFunctionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.Rotation, Area.FunctionDomain, Scope.CartesianCoordinateSystem,
        Scope.RadianScale, Ability.ConceptGeneralization
    ])
    .applyLabelVariants(trigonometricFunctions);

const deriveSpecialAngleValuesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.RightTriangle, Scope.RadianScale, Ability.ConceptDerivation
    ])
    .applyLabelVariants(trigonometricFunctions);

const expressTransformedAngleValuesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.TrigonometricIdentities, Scope.CartesianCoordinateSystem, Scope.RadianScale,
        Ability.LogicalInference
    ])
    .applyLabelVariants(trigonometricFunctions)
    .applyLabelVariants([[Area.Reflection], [Area.Rotation]]);

const explainTrigonometricParityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Scope.CartesianCoordinateSystem, Scope.RadianScale, Ability.DeductiveReasoning
    ])
    .applyLabelVariants([
        [Area.Sine, Area.OddFunctionSymmetry],
        [Area.Cosine, Area.EvenFunctionSymmetry],
        [Area.Tangent, Area.OddFunctionSymmetry]
    ]);

const explainTrigonometricPeriodicityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.FunctionPeriodicity, Scope.CartesianCoordinateSystem, Scope.RadianScale,
        Ability.DeductiveReasoning
    ])
    .applyLabelVariants(trigonometricFunctions);

const constructPeriodicModelBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.OscillationParameters, Area.FunctionPeriodicity,
        Ability.Formalization
    ])
    .applyLabelVariants([[Area.Sine], [Area.Cosine]]);

const explainInvertibleTrigonometricBranchBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionDomain, Area.FunctionMonotonicity, Area.FunctionInversion,
        Ability.ConceptDerivation
    ])
    .applyLabelVariants(trigonometricFunctions);

const solveTrigonometricEquationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionInversion, Area.EquationSolving, Ability.ProcedureExecution
    ])
    .applyLabelVariants(trigonometricFunctions);

const evaluateInverseTrigonometricSolutionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionInversion, Area.NumericApproximation, Scope.NumericalCalculator,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(trigonometricFunctions);

const interpretTrigonometricSolutionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionDomain, Area.SolutionSet, Ability.ResultInterpretation
    ])
    .applyLabelVariants(trigonometricFunctions);

const provePythagoreanIdentityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PythagoreanTrigonometricIdentity, Area.PythagoreanTheorem, Area.Circle,
    Scope.CartesianCoordinateSystem, Scope.DirectProof, Ability.DeductiveReasoning
]);

const recoverTrigonometricValueBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PythagoreanTrigonometricIdentity, Area.Quadrants, Area.Sine, Area.Cosine,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Area.Tangent]]);

const proveAngleAdditionIdentitiesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TrigonometricAngleAdditionIdentities, Scope.DirectProof, Ability.DeductiveReasoning
    ])
    .applyLabelVariants(trigonometricFunctions);

const applyAngleAdditionIdentitiesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TrigonometricAngleAdditionIdentities, Ability.ProcedureExecution
    ])
    .applyLabelVariants(trigonometricFunctions);

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'F-TF.A.1-interpret-radian-measure',
        interpretRadianMeasureBuilder,
        'A unit radius, two rays, a marked arc with a length, and a request to explain why its'
        + ' numerical length gives the angle in radians.'
    ),
    ...toTargets(
        'F-TF.A.2-extend-trigonometric-functions',
        extendTrigonometricFunctionsBuilder,
        'Start at (1, 0), mark directed travel (including a negative or multi-turn input), and ask'
        + ' how the endpoint defines the selected function beyond acute angles. For tangent the learner'
        + ' must identify the excluded endpoints.'
    ),
    ...toTargets(
        'F-TF.A.3-derive-special-angle-values',
        deriveSpecialAngleValuesBuilder,
        'Derive the requested exact ratio from a drawn 45–45–90 or 30–60–90 triangle, with the angle'
        + ' marked π/4, π/3, or π/6. The derivation must use the geometry of the triangle.'
    ),
    ...toTargets(
        'F-TF.A.3-express-transformed-angle-values',
        expressTransformedAngleValuesBuilder,
        'Relate the point at x to the point at π−x, π+x, or 2π−x. Use the resulting signed'
        + ' coordinates to express the requested value in terms of its value at x, retaining tangent’s'
        + ' exclusions.'
    ),
    ...toTargets(
        'F-TF.A.4-explain-trigonometric-parity',
        explainTrigonometricParityBuilder,
        'Show terminal points for x and −x and ask for the parity relation and the coordinate'
        + ' argument that holds across the function’s domain.'
    ),
    ...toTargets(
        'F-TF.A.4-explain-trigonometric-periodicity',
        explainTrigonometricPeriodicityBuilder,
        'Show a variable input and its shifted terminal point. Explain why a full turn preserves'
        + ' sine or cosine, or why a half turn preserves the tangent quotient wherever it is defined.'
    ),
    ...toTargets(
        'F-TF.B.5-construct-periodic-model',
        constructPeriodicModelBuilder,
        'Give a periodic situation, amplitude, cycles per time unit and midline. Ask for a suitable'
        + ' sine or cosine model with parameters fixed by those quantities. Supply phase information if'
        + ' the answer must be unique.'
    ),
    ...toTargets(
        'F-TF.B.6-explain-invertible-trigonometric-branch',
        explainInvertibleTrigonometricBranchBuilder,
        'Exhibit repeated outputs on the unrestricted domain. Require a strictly monotone branch,'
        + ' its range, and an explanation of how exchanging inputs and outputs on the branch gives a'
        + ' function.'
    ),
    ...toTargets(
        'F-TF.B.7-solve-trigonometric-equation',
        solveTrigonometricEquationBuilder,
        'Supply a model, units and a feasible input interval. Ask for every solution on that'
        + ' interval using the relevant inverse, including other branches and periods where applicable.'
    ),
    ...toTargets(
        'F-TF.B.7-evaluate-inverse-trigonometric-solutions',
        evaluateInverseTrigonometricSolutionsBuilder,
        'Provide an unevaluated contextual solution. Require the calculator expression, angle mode'
        + ' and rounded output at a stated precision. Preserve any branch or unit conversion in the'
        + ' expression.'
    ),
    ...toTargets(
        'F-TF.B.7-interpret-trigonometric-solutions',
        interpretTrigonometricSolutionsBuilder,
        'Supply the equation, candidate solution values and the modeled interval. Ask what the'
        + ' feasible values mean for the named quantity or events, including units and an explanation'
        + ' for discarded candidates.'
    ),
    ...toTargets(
        'F-TF.C.8-prove-pythagorean-identity',
        provePythagoreanIdentityBuilder,
        'Mark the terminal point (cos θ, sin θ) for an arbitrary angle on the unit circle. Use its'
        + ' coordinates and the Pythagorean theorem to deduce cos² θ + sin² θ = 1. A labeled diagram'
        + ' and valid equations can establish the deduction. Check axis endpoints directly to cover'
        + ' every real θ.'
    ),
    ...toTargets(
        'F-TF.C.8-recover-trigonometric-value',
        recoverTrigonometricValueBuilder,
        'Supply one exact ratio and a quadrant. Require another value using the identity and the'
        + ' sign implied by the quadrant. Include tan θ = sin θ / cos θ when it is given or requested.'
    ),
    ...toTargets(
        'F-TF.C.9-prove-angle-addition-identities',
        proveAngleAdditionIdentitiesBuilder,
        'Derive the selected sum or difference identity for arbitrary admissible angles. A chain of'
        + ' symbolic identities can give the complete proof. For tangent, retain the definedness'
        + ' conditions on the input ratios and result throughout.'
    ),
    ...toTargets(
        'F-TF.C.9-apply-angle-addition-identities',
        applyAngleAdditionIdentitiesBuilder,
        'Give individual angle information or exact component values and ask for an unknown using'
        + ' the sum or difference formula. Show the substitution, signs and any tangent restrictions.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
