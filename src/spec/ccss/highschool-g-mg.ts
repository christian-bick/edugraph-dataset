import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos
} from '../../lib/dataset-permutation-builder.ts';
import type {BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence} from '../../types/ml-engine.ts';

const spatialDensityModelingImplementation = defineImplementationPackage({
    id: 'spatial-density-modeling',
    description: 'Compute density per unit area or volume and use it to interpret an estimate for a second region.',
    generators: [
        {module: 'unit-dimension-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'spatial-density-model', strategy: 'new'}
    ]
});

const geometricIdealizationImplementation = defineImplementationPackage({
    id: 'geometric-idealization',
    description: 'Select a geometric model of a physical object and map its observations to the relevant dimensions.',
    generators: [{module: 'geometric-idealization-scenes', strategy: 'new'}],
    views: [
        {module: 'geometric-model-choice', strategy: 'new'}
    ]
});

const constrainedGeometricDesignImplementation = defineImplementationPackage({
    id: 'constrained-geometric-design',
    description: 'Design and verify a geometric solution under simultaneous constraints, with an objective for optimization.',
    generators: [{module: 'geometric-design-constraints', strategy: 'new'}],
    views: [
        {module: 'feasible-geometric-design', strategy: 'new'},
        {module: 'optimal-geometric-design', strategy: 'new'}
    ]
});

const idealizePhysicalObjectBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.GeometricIdealization, Ability.ConceptSpecification, Ability.RelevanceEvaluation])
    .applyLabelVariants([
        [Area.RightCircularCylinder, Area.VolumeCalculation],
        [Area.Rectangle, Area.AreaCalculation]
    ]);

const applySpatialDensityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.UnitDimensionality, Area.ProportionalScaling, Ability.ProcedureExecution,
        Ability.ResultInterpretation
    ])
    .applyLabelVariants([
        [Scope.ImperialAreaScale],
        [Scope.MetricAreaScale],
        [Scope.ImperialVolumeScale],
        [Scope.MetricVolumeScale]
    ]);

const produceFeasibleDesignBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ConstraintSystem, Area.RelationSatisfaction,
        Ability.SpatialGeneration, Ability.CorrectnessEvaluation
    ])
    .applyLabelVariants([
        [Area.Rectangle, Area.ProportionalScaling, Scope.TwoVariables],
        [Area.RectangularPrism, Area.VolumeCalculation, Scope.ThreeVariables]
    ]);

const establishOptimalDesignBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ConstrainedOptimization, Area.ConstraintSystem,
        Ability.SpatialGeneration, Ability.CorrectnessEvaluation, Ability.DeductiveReasoning
    ])
    .applyLabelVariants([
        [Area.Rectangle, Area.PerimeterCalculation, Area.AreaCalculation, Scope.TwoVariables, Scope.DirectProof],
        [Area.RectangularPrism, Area.VolumeCalculation, Area.SurfaceAreaCalculation, Scope.ThreeVariables, Scope.ProofByCases]
    ]);

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'G-MG.A.1-idealize-physical-object', idealizePhysicalObjectBuilder,
        geometricIdealizationImplementation,
        'Choose an ideal figure for a stated purpose. For example, estimate trunk volume from a'
        + ' representative circumference and length, or the area of a roughly rectangular site from'
        + ' representative side lengths. Choose relevant observations, map them to the model, state'
        + ' the simplifying assumptions and use the dimensions to estimate the requested measure.'
    ),
    ...toImplementationTodos(
        'G-MG.A.2-apply-spatial-density', applySpatialDensityBuilder,
        spatialDensityModelingImplementation,
        'Give measured area or volume, an amount for that region and a second region. Ask for the average density with units, an estimate using the same density, and what the estimate assumes. Show how units cancel and interpret the result, e.g. residents per square mile times square miles gives estimated residents.'
    ),
    ...toImplementationTodos(
        'G-MG.A.3-produce-feasible-design', produceFeasibleDesignBuilder,
        constrainedGeometricDesignImplementation,
        'Draw a dimensioned design and give values for the jointly constrained unknown dimensions.'
        + ' For a page layout, choose both column widths and check their ratio, usable width and gutters.'
        + ' For a container, choose length, width and height. Check capacity and all dimensional limits.'
    ),
    ...toImplementationTodos(
        'G-MG.A.3-establish-optimal-design', establishOptimalDesignBuilder,
        constrainedGeometricDesignImplementation,
        'For a rectangle of fixed perimeter, choose side lengths within the stated limits. Prove an'
        + ' area bound for every allowed rectangle and show your design attains it. For a box of'
        + ' fixed capacity with finitely many permitted sizes, compare every feasible dimension triple'
        + ' and show that none uses less surface material than your design. Verify all constraints.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
