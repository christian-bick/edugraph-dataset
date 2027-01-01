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

// Select the equation family and roots attainable on the trial grid in function-intersections.
// Method comparisons also need the required precision and available tools.
const equationMethodGenerators = [
    {module: 'function-intersections', strategy: 'expand'},
    {module: 'equation-method-constraints', strategy: 'new'}
] as const;
const equationMethodViews = [
    {module: 'equation-trials', strategy: 'new'},
    {module: 'equation-intersections', strategy: 'new'},
    {module: 'equation-method-choice', strategy: 'new'}
] as const;

export const obliqueSolidRepresentations = defineImplementationPackage({
    id: 'oblique-solid-representations',
    description: 'Draw and interpret an oblique projection of a prism or pyramid using a true-size face and scaled receding edges.',
    generators: [{module: 'dimensioned-solid-models', strategy: 'reuse'}],
    views: [{module: 'draw-oblique-projection', strategy: 'new'}, {module: 'read-oblique-drawing', strategy: 'new'}]
});

export const drawObliqueProjection = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Scope.ObliqueDrawing, Ability.SpatialGeneration, Ability.VisualArticulation])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]]);

export const readObliqueDrawing = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Scope.ObliqueDrawing, Area.ShapeNaming, Ability.SpatialInterpretation, Ability.ConceptClassification])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]]);

export const quadraticEquationMethods = defineImplementationPackage({
    id: 'quadratic-equation-methods',
    description: 'Solve quadratic equations by trials or graphing and compare the efficiency of available ' +
        'methods.',
    generators: equationMethodGenerators,
    views: equationMethodViews
});

export const linearSystemMethods = defineImplementationPackage({
    id: 'linear-system-methods',
    description: 'Organize systematic trials for a linear system and compare solution methods for the given ' +
        'problem.',
    generators: [{module: 'planar-linear-systems', strategy: 'expand'}],
    views: [
        {module: 'linear-system-trials', strategy: 'new'},
        {module: 'linear-system-method-choice', strategy: 'new'}
    ]
});

export const digitalSineModel = defineImplementationPackage({
    id: 'digital-sine-model',
    description: 'Model a periodic quantity with an unshifted sine curve and verify the amplitude and period ' +
        'digitally.',
    generators: [{module: 'unshifted-sine-models', strategy: 'new'}],
    views: [{module: 'sine-model-workspace', strategy: 'new'}]
});

export const studyInstrumentDesign = defineImplementationPackage({
    id: 'study-instrument-design',
    description: 'Design a study with a population, sampling rule and data collection instrument suited to ' +
        'the question.',
    generators: [{module: 'survey-planning', strategy: 'new'}],
    views: [{module: 'study-protocol', strategy: 'new'}]
});
