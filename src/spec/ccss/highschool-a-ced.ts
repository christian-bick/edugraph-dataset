import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

const constraintTypes = [
    [Area.Equation],
    [Area.Inequality],
    [Area.SystemOfEquations],
    [Area.SystemOfInequalities],
    [Area.ConstraintSystem, Area.Equation, Area.Inequality]
];

const modelAndSolveEquationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Scope.SingleVariable,
        Ability.TextualReception, Ability.Formalization, Ability.ProcedureExecution,
        Ability.ResultInterpretation
    ])
    .applyLabelVariants([
        [Area.AffineExpressionDependence],
        [Area.QuadraticExpressionDependence],
        [Area.RationalExpressionDependence],
        [Area.ExponentialExpressionDependence]
    ]);

const modelAndSolveInequalityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicModeling, Area.Inequality, Area.InequalitySolving, Scope.SingleVariable,
    Ability.TextualReception, Ability.Formalization, Ability.ProcedureExecution,
    Ability.ResultInterpretation
]);

const modelQuantityRelationshipBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.Equation, Ability.TextualReception, Ability.Formalization
    ])
    .applyLabelVariants([
        [
            Area.AffineExpressionDependence, Area.NumericFunction, Area.IndependentVariable,
            Area.DependentVariable
        ],
        [
            Area.QuadraticExpressionDependence, Area.NumericFunction, Area.IndependentVariable,
            Area.DependentVariable
        ],
        [
            Area.ExponentialExpressionDependence, Area.NumericFunction, Area.IndependentVariable,
            Area.DependentVariable
        ],
        [Area.AffineExpressionDependence, Area.VaryingVariable, Scope.TwoVariables],
        [Area.AffineExpressionDependence, Area.VaryingVariable, Scope.ThreeVariables]
    ]);

const graphQuantityRelationshipBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Equation, Area.OrderedCoordinatePair, Scope.TwoVariables, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Scope.StepMagnitude, Ability.VisualArticulation
    ])
    .applyLabelVariants([
        [Area.AffineExpressionDependence, Area.LineGraphing],
        [Area.QuadraticExpressionDependence],
        [Area.ExponentialExpressionDependence]
    ]);

const representContextualConstraintsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Scope.VerbalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
    ])
    .applyLabelVariants(constraintTypes);

const interpretFeasibleOptionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.RelationSatisfaction, Scope.VerbalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Ability.ResultInterpretation
    ])
    .applyLabelVariants(constraintTypes);

const rearrangeFormulaBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Equation, Area.EquationSolving, Area.Parameter, Area.ConstraintTransformationLogic,
    Scope.SingleVariable, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
]);

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'A-CED.A.3-represent-contextual-constraints',
        representContextualConstraintsBuilder,
        'A short specification gives quantities, limits and units. Ask the learner to write each'
        + ' condition on the same variables, preserving equality, strictness, inclusivity and'
        + ' simultaneous applicability. For example, express an exact order size together with a'
        + ' spending cap.'
    ),
    ...toTargets(
        'A-CED.A.3-interpret-feasible-options',
        interpretFeasibleOptionsBuilder,
        'Give the context, constraints and proposed choices. Test each assignment against the'
        + ' relevant conditions, identify a binding or violated condition, and explain what that means'
        + ' for the choice. Include an option that meets the algebraic restrictions but violates a'
        + ' stated real-world restriction such as whole servings.'
    ),
    ...toTargets(
        'A-CED.A.4-rearrange-formula',
        rearrangeFormulaBuilder,
        'Give a named relationship and a requested subject. Show reversible steps with the other'
        + ' quantities held fixed and retain the conditions for the result. For V = IR, produce R = V/I'
        + ' for I ≠ 0. If the starting domain permits zero current, account for that case separately.'
    ),
    ...toTargets(
        'A-CED.A.2-graph-quantity-relationship',
        graphQuantityRelationshipBuilder,
        'Give the equation and its quantities. The learner assigns a quantity and unit to each axis,'
        + ' chooses and labels a tick increment for each axis so the scales show the admissible domain,'
        + ' and draws all ordered pairs that satisfy the equation. A whole-item restriction yields separate'
        + ' points.'
    ),
    ...toTargets(
        'A-CED.A.1-model-and-solve-equation',
        modelAndSolveEquationBuilder,
        'From a situation, name the unknown, write the governing equation, solve over the admissible'
        + ' domain, and state what the answer means. Examples include an area condition, a travel-time'
        + ' equation with an excluded speed, and a growth threshold reached at equality.'
    ),
    ...toTargets(
        'A-CED.A.1-model-and-solve-inequality',
        modelAndSolveInequalityBuilder,
        'Build an inequality from a limit or requirement, solve it, then report the allowable'
        + ' quantities. Distinguish “under budget” from “at most the budget”, including the boundary'
        + ' and any whole-item restriction.'
    ),
    ...toTargets(
        'A-CED.A.2-model-quantity-relationship',
        modelQuantityRelationshipBuilder,
        'From a described situation, name each varying quantity with its unit and write one equation'
        + ' that relates them. Cover explicit rules for a dependent quantity and implicit relations'
        + ' such as the combined-price condition 8a + 5b = 100. Include a relation among three'
        + ' quantities.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
