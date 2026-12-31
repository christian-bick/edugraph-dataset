import {defineImplementationPackage, defineOntologyPackage} from '../../lib/dataset-permutation-builder.ts';

// Keep the original package IDs when a later stage needs the same work.
export const primarySurveyPlanning = defineImplementationPackage({
    id: 'primary-survey-planning',
    description: 'Connect a question that admits varied answers to a sampling and recording plan.',
    generators: [{module: 'survey-planning', strategy: 'new'}],
    views: [{module: 'simple-survey-plan', strategy: 'new'}]
});

export const primaryObservationRecords = defineImplementationPackage({
    id: 'primary-observation-records',
    description: 'Present a sequence of observations or trials with enough information to record each event.',
    generators: [{module: 'observation-records', strategy: 'new'}],
    views: [{module: 'observation-log', strategy: 'new'}]
});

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

export const countsAndParts = defineImplementationPackage({
    id: 'counts-and-parts',
    description: 'Contrast a count of whole objects with a measured fraction of a unit in the same situation.',
    generators: [{module: 'whole-and-fraction-quantities', strategy: 'new'}],
    views: [{module: 'numbers-counts-and-parts', strategy: 'new'}]
});

export const rationalPartialCalculations = defineImplementationPackage({
    id: 'rational-partial-calculations',
    description: 'Show a split operand and elicit the reasoning that recombines partial results.',
    generators: [{module: 'rational-partial-calculations', strategy: 'new'}],
    views: [{module: 'rational-partial-step-explanation', strategy: 'new'}]
});

export const primeFactorDecomposition = defineImplementationPackage({
    id: 'prime-factor-decomposition',
    description: 'Record every prime factor with its multiplicity and verify the product.',
    generators: [{module: 'prime-factorization', strategy: 'new'}],
    views: [{module: 'numbers-prime-factorization', strategy: 'new'}]
});

export const scientificFormChoice = defineImplementationPackage({
    id: 'scientific-form-choice',
    description: 'Ask which notation best communicates a magnitude for a specified purpose.',
    generators: [{module: 'scientific-notation-quantities', strategy: 'expand'}],
    views: [{module: 'scientific-context-form-choice', strategy: 'new'}]
});

export const rationalDifferenceContext = defineImplementationPackage({
    id: 'rational-difference-context',
    description: 'Relate the sign of a difference to the order of two readings in context.',
    generators: [{module: 'rational-problem-calculations', strategy: 'reuse'}],
    views: [{module: 'rational-difference-story', strategy: 'new'}]
});

export const numberSystemExtensions = defineImplementationPackage({
    id: 'number-system-extensions',
    description: 'Use subtraction and division examples to motivate extending the current number system.',
    generators: [{module: 'number-system-boundaries', strategy: 'new'}],
    views: [{module: 'numbers-extension-counterexample', strategy: 'new'}]
});

export const fractionReferenceExamples = defineImplementationPackage({
    id: 'fraction-reference-examples',
    description: 'Explain the reference whole in examples involving one unit, several units or a collection.',
    generators: [{module: 'fraction-reference-quantities', strategy: 'new'}],
    views: [
        {module: 'fractions-reference-explanation', strategy: 'new'},
        {module: 'fractions-relative-share', strategy: 'new'}
    ]
});

export const contextualRounding = [{module: 'contextual-rounding', strategy: 'new'}] as const;

export const rationalRoundingJustification = defineImplementationPackage({
    id: 'rational-rounding-justification',
    description: 'Justify the precision needed for a decision with an integer or decimal input.',
    generators: contextualRounding,
    views: [{module: 'numbers-rounding-justification', strategy: 'new'}]
});

export const rationalResultReview = defineImplementationPackage({
    id: 'rational-result-review',
    description: 'Check a proposed rational result and interpret it relative to its original reference.',
    generators: [{module: 'rational-problem-calculations', strategy: 'expand'}],
    views: [{module: 'rational-result-review', strategy: 'new'}]
});

export const rationalUndo = defineImplementationPackage({
    id: 'rational-undo',
    description: 'Explain an inverse relationship and use it to reconstruct an input.',
    generators: [{module: 'rational-inverse-relations', strategy: 'new'}],
    views: [
        {module: 'rational-undo-explanation', strategy: 'new'},
        {module: 'rational-undo-input', strategy: 'new'}
    ]
});

export const percentBarExplanation = defineImplementationPackage({
    id: 'percent-bar-explanation',
    description: 'Explain a percentage as a share of the whole using a scaled bar.',
    generators: [{module: 'percent-quantity-relations', strategy: 'reuse'}],
    views: [{module: 'percent-bar-explanation', strategy: 'new'}]
});

export const elementaryPowerMeaning = defineImplementationPackage({
    id: 'elementary-power-meaning',
    description: 'Relate a power to repeated factors and a root to its defining power.',
    generators: [
        {module: 'numerical-power-expressions', strategy: 'expand'},
        {module: 'elementary-radical-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'power-factor-explanation', strategy: 'new'},
        {module: 'root-index-explanation', strategy: 'new'}
    ]
});

export const decimalMethodSelection = defineImplementationPackage({
    id: 'decimal-method-selection',
    description: 'Choose and describe a written method for a particular decimal calculation.',
    generators: [{module: 'decimal-method-comparison', strategy: 'new'}],
    views: [{module: 'decimal-method-selection', strategy: 'new'}]
});

export const contextualUnitIteration = defineImplementationPackage({
    id: 'contextual-unit-iteration',
    description: 'Connect repeated units to a standard length, area or volume in context.',
    generators: [{module: 'unit-iteration-models', strategy: 'new'}],
    views: [{module: 'measure-repeated-unit-story', strategy: 'new'}]
});

export const poweredUnitConversion = defineImplementationPackage({
    id: 'powered-unit-conversion',
    description: 'Derive area and volume conversions from the corresponding length conversion.',
    generators: [{module: 'measurement-conversion-values', strategy: 'expand'}],
    views: [{module: 'measure-conversion-bidirectional', strategy: 'expand'}]
});

export const currencyValueConversion = defineImplementationPackage({
    id: 'currency-value-conversion',
    description: 'Convert between euros and cents in both directions.',
    generators: [{module: 'measurement-conversion-values', strategy: 'expand'}],
    views: [{module: 'measure-conversion-bidirectional', strategy: 'expand'}]
});

export const turnAngleScale = defineImplementationPackage({
    id: 'turn-angle-scale',
    description: 'Use the ratio of 360 degrees to one full turn to convert angular measures in either direction.',
    generators: [{module: 'measurement-ratio-relations', strategy: 'expand'}],
    views: [{module: 'measure-ratio-conversion', strategy: 'expand'}]
});

export const mixedPlaneMeasures = defineImplementationPackage({
    id: 'mixed-plane-measures',
    description: 'Partition composite regions for area and trace their exposed boundaries for perimeter.',
    generators: [{module: 'mixed-plane-figures', strategy: 'new'}],
    views: [
        {module: 'measure-mixed-area', strategy: 'new'},
        {module: 'measure-mixed-boundary', strategy: 'new'}
    ]
});

// Each scene supplies the selected objects, ordered commands and resulting measures with units.
const digitalMeasurementViews = [{module: 'measure-digital-procedure', strategy: 'new'}] as const;

export const digitalPlaneMeasurement = defineImplementationPackage({
    id: 'digital-plane-measurement',
    description: 'Record the commands, selected objects and results for a plane measurement.',
    generators: [{module: 'plane-measurement-scenes', strategy: 'new'}],
    views: digitalMeasurementViews
});

export const cylinderSurfacePackage = defineImplementationPackage({
    id: 'cylinder-surface',
    description: 'Unroll the curved surface of a cylinder and account for both bases.',
    generators: [{module: 'curved-solid-surface-relations', strategy: 'new'}],
    views: [{module: 'cylinder-surface-unrolling', strategy: 'new'}]
});

export const mixedSolidMeasures = defineImplementationPackage({
    id: 'mixed-solid-measures',
    description: 'Combine volumes and identify exposed surfaces at joins between unlike solids.',
    generators: [{module: 'mixed-solid-assemblies', strategy: 'new'}],
    views: [
        {module: 'mixed-solid-volume', strategy: 'new'},
        {module: 'mixed-solid-surface', strategy: 'new'}
    ]
});

export const digitalSolidMeasurement = defineImplementationPackage({
    id: 'digital-solid-measurement',
    description: 'Record the construction and commands used to measure volume or surface area.',
    generators: [{module: 'solid-measurement-scenes', strategy: 'new'}],
    views: digitalMeasurementViews
});

export const digitalLengthReadings = defineImplementationPackage({
    id: 'digital-length-readings',
    description: 'Read distances from a digital instrument with a specified reference point.',
    generators: [{module: 'laser-distance-observations', strategy: 'new'}],
    views: [{module: 'measure-laser-reading', strategy: 'new'}]
});

export const measurementSourceDecisions = defineImplementationPackage({
    id: 'measurement-source-decisions',
    description: 'Extract relevant measurements and judge the method and result against a practical constraint.',
    generators: [{module: 'contextual-measurement-sources', strategy: 'new'}],
    views: [
        {module: 'measure-source-extraction', strategy: 'new'},
        {module: 'measure-method-fitness', strategy: 'new'},
        {module: 'measure-outcome-judgment', strategy: 'new'}
    ]
});

export const digitalFigureMeasurement = defineImplementationPackage({
    id: 'digital-figure-measurement',
    description: 'Use a digital construction to check a derived length or angle.',
    generators: [{module: 'figure-measurement-scenes', strategy: 'new'}],
    views: digitalMeasurementViews
});

export const variableUse = defineImplementationPackage({
    id: 'variable-use',
    description: 'Use and illustrate a letter as an unknown, a general number or a variable quantity.',
    generators: [{module: 'algebra-variable-models', strategy: 'expand'}],
    views: [
        {module: 'algebra-variable-role-use', strategy: 'new'},
        {module: 'algebra-variable-role-example', strategy: 'new'}
    ]
});

export const contextualExpressionRewrite = defineImplementationPackage({
    id: 'contextual-expression-rewrite',
    description: 'Transform an expression and preserve the meaning of its terms in context.',
    generators: [{module: 'algebra-score-context-equivalence', strategy: 'reuse'}],
    views: [{module: 'algebra-contextual-expression-rewrite', strategy: 'new'}]
});

export const percentGrowthSheet = defineImplementationPackage({
    id: 'percent-growth-sheet',
    description: 'Build a spreadsheet that tracks the reference amount for each percentage change.',
    generators: [{module: 'multistep-percent-relations', strategy: 'reuse'}],
    views: [{module: 'linked-percentage-sheet', strategy: 'new'}]
});

export const scalePlanFromMeasures = defineImplementationPackage({
    id: 'scale-plan-from-measures',
    description: 'Construct a plan from written dimensions at a specified scale.',
    generators: [{module: 'scale-drawing-reproductions', strategy: 'reuse'}],
    views: [{module: 'scale-plan-construction', strategy: 'new'}]
});

export const everydayFunctionTranslations = defineImplementationPackage({
    id: 'everyday-function-translations',
    description: 'Translate an everyday dependency between words, value tables and plots.',
    generators: [{module: 'everyday-function-records', strategy: 'new'}],
    views: [
        {module: 'function-record-description', strategy: 'new'},
        {module: 'function-record-construction', strategy: 'new'},
        {module: 'function-record-transfer', strategy: 'new'}
    ]
});

export const directInverseContrast = defineImplementationPackage({
    id: 'direct-inverse-contrast',
    description: 'Use a constant ratio and a constant product to distinguish two relationships.',
    generators: [{module: 'proportional-dependence-pairs', strategy: 'new'}],
    views: [{module: 'proportional-dependence-classification', strategy: 'new'}]
});

export const inverseProportionalApplications = defineImplementationPackage({
    id: 'inverse-proportional-applications',
    description: 'Find a missing amount or build a model from a fixed product in context.',
    generators: [{module: 'fixed-product-quantities', strategy: 'new'}],
    views: [
        {module: 'inverse-proportion-value', strategy: 'new'},
        {module: 'inverse-proportion-model', strategy: 'new'}
    ]
});

export const practicalModelSheet = defineImplementationPackage({
    id: 'practical-model-sheet',
    description: 'Set up a spreadsheet model and use it to answer a practical question.',
    generators: [{module: 'practical-function-assignments', strategy: 'new'}],
    views: [{module: 'practical-model-sheet', strategy: 'new'}]
});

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

export const linearEquationMethods = defineImplementationPackage({
    id: 'linear-equation-methods',
    description: 'Solve linear equations by trials, intersections or digital algebra and compare methods.',
    generators: [...equationMethodGenerators, {module: 'single-variable-affine-equations', strategy: 'reuse'}],
    views: [...equationMethodViews, {module: 'affine-equation-tool-steps', strategy: 'new'}]
});

export const affineFeatureCorrespondence = defineImplementationPackage({
    id: 'affine-feature-correspondence',
    description: 'Identify the same rate and intercept across a rule, graph and table.',
    generators: [{module: 'signed-affine-quantity', strategy: 'reuse'}],
    views: [{module: 'affine-parameter-crosswalk', strategy: 'new'}]
});

export const linearContextApplication = defineImplementationPackage({
    id: 'linear-context-application',
    description: 'Interpret predictions and inverse values of a supplied linear model within its domain.',
    generators: [{module: 'signed-affine-quantity', strategy: 'expand'}],
    views: [
        {module: 'affine-context-prediction', strategy: 'new'},
        {module: 'affine-context-inversion', strategy: 'new'}
    ]
});

export const linearContextInvention = defineImplementationPackage({
    id: 'linear-context-invention',
    description: 'Create a situation consistent with a given rate, intercept and domain.',
    generators: [{module: 'signed-affine-quantity', strategy: 'reuse'}],
    views: [{module: 'affine-situation-invention', strategy: 'new'}]
});

export const geometricSceneDescription = defineImplementationPackage({
    id: 'geometric-scene-description',
    description: 'Identify geometric features and explain spatial relationships in a real scene.',
    generators: [{module: 'geometric-scene-features', strategy: 'new'}],
    views: [
        {module: 'geometry-scene-naming', strategy: 'new'},
        {module: 'geometry-scene-relations', strategy: 'new'}
    ]
});

export const solidMotionPrediction = defineImplementationPackage({
    id: 'solid-motion-prediction',
    description: 'Predict where a marked feature of a solid moves and how it faces.',
    generators: [{module: 'solid-rigid-motions', strategy: 'new'}],
    views: [{module: 'solid-motion-prediction', strategy: 'new'}]
});

export const coordinateDilationDrawing = defineImplementationPackage({
    id: 'coordinate-dilation-drawing',
    description: 'Construct a coordinate image from a center and scale factor.',
    generators: [{module: 'plane-transformation-relations', strategy: 'reuse'}],
    views: [{module: 'dilation-image-drawing', strategy: 'new'}]
});

export const digitalCoordinateImages = defineImplementationPackage({
    id: 'digital-coordinate-images',
    description: 'Record vertex entries and transformation commands alongside the resulting image.',
    generators: [{module: 'plane-transformation-relations', strategy: 'reuse'}],
    views: [{module: 'coordinate-image-commands', strategy: 'new'}]
});

export const identifyNetSolid = defineImplementationPackage({
    id: 'identify-net-solid',
    description: 'Infer the folded solid from face shapes and adjacencies in a net.',
    generators: [{module: 'polyhedral-nets', strategy: 'reuse'}],
    views: [{module: 'solid-from-net', strategy: 'new'}]
});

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

export const mediaChartFraming = defineImplementationPackage({
    id: 'media-chart-framing',
    description: 'Compare zero and truncated baselines for the same integer counts. In media examples, ' +
        'also examine how the headline frames the comparison.',
    generators: [{module: 'quantitative-display-scales', strategy: 'expand'}],
    views: [
        {module: 'bar-baseline-critique', strategy: 'new'},
        {module: 'media-chart-critique', strategy: 'new'}
    ]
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

export const simpleInterest = defineImplementationPackage({
    id: 'simple-interest',
    description: 'Calculate the interest earned and explain why each year contributes the same amount.',
    generators: [{module: 'multistep-percent-relations', strategy: 'reuse'}],
    views: [{module: 'simple-interest-explanation', strategy: 'new'}]
});

export const obliqueSolidRepresentations = defineOntologyPackage({
    id: 'oblique-solid-representations',
    description: 'Describe a drawing with a front face in true shape and receding edges at a specified angle and scale.',
    changes: [{dimension: 'Scope', entities: ['ObliqueDrawing']}]
});

export const primarySystematicCounting = defineImplementationPackage({
    id: 'primary-systematic-counting',
    description: 'Represent everyday choices whose combinations can be enumerated systematically.',
    generators: [{module: 'finite-choice-products', strategy: 'new'}],
    views: [{module: 'systematic-list-and-count', strategy: 'new'}]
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
