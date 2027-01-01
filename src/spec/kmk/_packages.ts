import {defineImplementationPackage, defineOntologyPackage} from '../../lib/dataset-permutation-builder.ts';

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

export const specifiedSolidModels = defineImplementationPackage({
    id: 'specified-solid-models',
    description: 'Construct and recognize scaled physical or digital models of prisms and pyramids.',
    generators: [{module: 'dimensioned-solid-models', strategy: 'new'}],
    views: [
        {module: 'assemble-specified-solid', strategy: 'new'},
        {module: 'identify-model-solid', strategy: 'new'}
    ]
});

export const angleSizeClasses = defineImplementationPackage({
    id: 'angle-size-classes',
    description: 'Classify angles using right and straight angles as benchmarks.',
    generators: [{module: 'angle-measurement', strategy: 'expand'}],
    views: [{module: 'classify-angle-opening', strategy: 'new'}]
});

export const triangleDualClassification = defineImplementationPackage({
    id: 'triangle-dual-classification',
    description: 'Classify the same triangle by sides and angles, justifying both judgments.',
    generators: [{module: 'triangle-side-angle-attributes', strategy: 'new'}],
    views: [{module: 'triangle-dual-classification', strategy: 'new'}]
});

export const quadrilateralSideProperties = defineImplementationPackage({
    id: 'quadrilateral-side-properties',
    description: 'Classify marked quadrilaterals using parallel opposite sides or equal adjacent sides.',
    generators: [{module: 'quadrilateral-side-relations', strategy: 'new'}],
    views: [{module: 'quadrilateral-side-classification', strategy: 'new'}]
});

export const solidFamilyClassification = defineImplementationPackage({
    id: 'solid-family-classification',
    description: 'Sort solids by their bases, faces, edges and curved surfaces.',
    generators: [{module: 'solid-family-attributes', strategy: 'new'}],
    views: [{module: 'classify-solid-properties', strategy: 'new'}]
});

export const linePositionDescription = defineImplementationPackage({
    id: 'line-position-description',
    description: 'Describe how the specified lines in a configuration meet or run parallel.',
    generators: [{module: 'geometry-primitives', strategy: 'expand'}],
    views: [{module: 'describe-line-position', strategy: 'new'}]
});

export const theoremLedConstructions = defineImplementationPackage({
    id: 'theorem-led-constructions',
    description: 'Construct a figure using the Pythagorean theorem or similarity and verify the constraints.',
    generators: [{module: 'theorem-construction-constraints', strategy: 'new'}],
    views: [
        {module: 'construct-with-pythagoras', strategy: 'new'},
        {module: 'construct-with-similarity', strategy: 'new'}
    ]
});

export const surveyOutputAnalysis = defineImplementationPackage({
    id: 'survey-output-analysis',
    description: 'Connect individual survey records with grouped output, charts and claims about a sample.',
    generators: [{module: 'survey-output', strategy: 'new'}],
    views: [
        {module: 'survey-output-interpretation', strategy: 'new'},
        {module: 'survey-linked-table-chart', strategy: 'new'}
    ]
});

// Keep hits and trial counts for each run, distinguishing simulations from recorded observations.
const repeatedChanceRuns = [{module: 'repeated-chance-runs', strategy: 'new'}] as const;

export const simulationRunDecision = defineImplementationPackage({
    id: 'simulation-run-decision',
    description: 'Compare simulation runs and relate the pooled estimate to a stated benchmark.',
    generators: repeatedChanceRuns,
    views: [{module: 'simulation-run-decision', strategy: 'new'}]
});

export const observedRange = defineImplementationPackage({
    id: 'observed-range',
    description: 'Interpret the endpoints and spread of an observed data set.',
    generators: [{module: 'numerical-data', strategy: 'expand'}],
    views: [{module: 'contextual-range-summary', strategy: 'new'}]
});

export const categoryShares = defineImplementationPackage({
    id: 'category-shares',
    description: 'Construct and interpret sectors whose sizes represent category shares.',
    generators: [{module: 'category-shares', strategy: 'new'}],
    views: [
        {module: 'pie-chart-draw', strategy: 'new'},
        {module: 'pie-chart-read', strategy: 'new'}
    ]
});

export const timeSeriesDisplays = defineImplementationPackage({
    id: 'time-series-displays',
    description: 'Plot successive observations and interpret change over a stated interval.',
    generators: [{module: 'dated-observations', strategy: 'new'}],
    views: [
        {module: 'time-series-draw', strategy: 'new'},
        {module: 'time-series-read', strategy: 'new'}
    ]
});

export const spreadsheetChartPreview = defineImplementationPackage({
    id: 'spreadsheet-chart-preview',
    description: 'Link a chart to its source range and interpret the result of the selected settings.',
    generators: [{module: 'chart-source-ranges', strategy: 'new'}],
    views: [{module: 'chart-settings-preview', strategy: 'new'}]
});

export const everydayChanceAccounts = defineImplementationPackage({
    id: 'everyday-chance-accounts',
    description: 'Describe events, possible outcomes and the likelihoods reported in everyday examples.',
    generators: [{module: 'everyday-chance-cases', strategy: 'new'}],
    views: [
        {module: 'everyday-event-description', strategy: 'new'},
        {module: 'reported-risk-description', strategy: 'new'}
    ]
});

export const trialCountReliability = defineImplementationPackage({
    id: 'trial-count-reliability',
    description: 'Compare variation across repeated batches of different sizes.',
    generators: repeatedChanceRuns,
    views: [{module: 'trial-count-interpretation', strategy: 'new'}]
});

export const simpleEventWeights = defineImplementationPackage({
    id: 'simple-event-weights',
    description: 'Combine outcome probabilities for an event and express the calculation in a spreadsheet.',
    generators: [{module: 'finite-event-weights', strategy: 'new'}],
    views: [
        {module: 'simple-event-sum', strategy: 'new'},
        {module: 'probability-formula', strategy: 'new'}
    ]
});

export const obliqueSolidRepresentations = defineOntologyPackage({
    id: 'oblique-solid-representations',
    description: 'Describe a drawing with a front face in true shape and receding edges at a specified angle and scale.',
    changes: [{dimension: 'Scope', entities: ['ObliqueDrawing']}]
});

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
