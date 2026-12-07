import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    defineOntologyPackage,
    toImplementationTodos,
    toOntologyTodo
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

const geometricIdealizationOntology = defineOntologyPackage({
    id: 'geometric-idealization',
    description: 'Describe the choice of an ideal figure and the correspondence between its dimensions and observed features. Ontology issue #100 considers this Area alongside shared modeling abilities.',
    changes: [{dimension: 'Area', entities: ['GeometricIdealization']}]
});

const constrainedGeometricDesignOntology = defineOntologyPackage({
    id: 'constrained-geometric-design',
    description: 'Distinguish producing a feasible geometric design from establishing its optimality. Ontology issue #100 considers these candidate Areas alongside shared modeling abilities.',
    changes: [{dimension: 'Area', entities: ['ConstrainedGeometricDesign', 'GeometricDesignOptimization']}]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'G-MG.A.2-apply-spatial-density', applySpatialDensityBuilder,
        spatialDensityModelingImplementation,
        'Give measured area or volume, an amount for that region and a second region. Ask for the average density with units, an estimate using the same density, and what the estimate assumes. Show how units cancel and interpret the result, e.g. residents per square mile times square miles gives estimated residents.'
    )
];

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo(
        'G-MG.A.1', 'Idealize a physical object', geometricIdealizationOntology,
        'Choose an idealized figure, map its dimensions to features of the object and justify the simplification.'
    ),
    toOntologyTodo(
        'G-MG.A.3', 'Produce a feasible design', constrainedGeometricDesignOntology,
        'Supply a dimensioned design and establish that it satisfies every stated physical and proportional constraint.'
    ),
    toOntologyTodo(
        'G-MG.A.3', 'Establish an optimal design', constrainedGeometricDesignOntology,
        'Give a feasible design and show why the objective cannot improve over the admissible alternatives.'
    )
];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
