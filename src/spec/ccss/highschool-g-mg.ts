import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
import type {BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence} from '../../types/ml-engine.ts';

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

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'G-MG.A.1-idealize-physical-object', idealizePhysicalObjectBuilder,
        'Choose an ideal figure for a stated purpose. For example, estimate trunk volume from a'
        + ' representative circumference and length, or the area of a roughly rectangular site from'
        + ' representative side lengths. Choose relevant observations, map them to the model, state'
        + ' the simplifying assumptions and use the dimensions to estimate the requested measure.'
    ),
    ...toTargets(
        'G-MG.A.3-produce-feasible-design', produceFeasibleDesignBuilder,
        'Draw a dimensioned design and give values for the jointly constrained unknown dimensions.'
        + ' For a page layout, choose both column widths and check their ratio, usable width and gutters.'
        + ' For a container, choose length, width and height. Check capacity and all dimensional limits.'
    ),
    ...toTargets(
        'G-MG.A.3-establish-optimal-design', establishOptimalDesignBuilder,
        'For a rectangle of fixed perimeter, choose side lengths within the stated limits. Prove an'
        + ' area bound for every allowed rectangle and show your design attains it. For a box of'
        + ' fixed capacity with finitely many permitted sizes, compare every feasible dimension triple'
        + ' and show that none uses less surface material than your design. Verify all constraints.'
    ),
    ...toTargets(
        'G-MG.A.2-apply-spatial-density', applySpatialDensityBuilder,
        'Give measured area or volume, an amount for that region and a second region. Ask for the average density with units, an estimate using the same density, and what the estimate assumes. Show how units cancel and interpret the result, e.g. residents per square mile times square miles gives estimated residents.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
