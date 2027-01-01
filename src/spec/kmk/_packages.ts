import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {defineImplementationPackage} from '../../lib/dataset-permutation-builder.ts';

// Keep the original package IDs when a later stage needs the same work.
export const everydayMeasureBenchmarks = defineImplementationPackage({
    id: 'everyday-measure-benchmarks',
    description: 'Use typical ranges for familiar objects and events to choose a unit reference or check a claim.',
    generators: [{module: 'measurement-benchmarks', strategy: 'new'}],
    views: [
        {module: 'measure-unit-representative', strategy: 'new'},
        {module: 'measure-benchmark-plausibility', strategy: 'new'}
    ]
});

export const measurementUnitChoice = defineImplementationPackage({
    id: 'measurement-unit-choice',
    description: 'Compare candidate units against the required precision or the need to reproduce a measurement.',
    generators: [{module: 'measurement-unit-contexts', strategy: 'new'}],
    views: [{module: 'measure-unit-choice', strategy: 'new'}]
});

export const contextualRounding = [{module: 'contextual-rounding', strategy: 'new'}] as const;

export const drawObliqueProjection = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Scope.ObliqueDrawing, Ability.SpatialGeneration, Ability.VisualArticulation])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]]);

export const readObliqueDrawing = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Scope.ObliqueDrawing, Area.ShapeNaming, Ability.SpatialInterpretation, Ability.ConceptClassification])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]]);

export const studyInstrumentDesign = defineImplementationPackage({
    id: 'study-instrument-design',
    description: 'Design a study with a population, sampling rule and data collection instrument suited to ' +
        'the question.',
    generators: [{module: 'survey-planning', strategy: 'new'}],
    views: [{module: 'study-protocol', strategy: 'new'}]
});
