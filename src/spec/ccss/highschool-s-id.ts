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

// Interpreting Categorical and Quantitative Data (S-ID)

const constructNumericalDistributionPlotBuilder = new DatasetPermutationBuilder().addLabels([
    Ability.VisualArticulation
]).applyLabelVariants([
    [Area.FrequencyDistribution, Scope.LinePlot],
    [Area.FrequencyDistribution, Scope.Histogram],
    [Area.Quartile, Area.Median, Scope.BoxPlot]
]);

const constructTwoWayFrequencyTableBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FrequencyDistribution,
    Scope.TwoWayTable,
    Ability.VisualArticulation
]);

const assessCategoricalAssociationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ConditionalRelativeFrequency,
    Area.ContingencyAssociation,
    Scope.TwoWayTable,
    Ability.ProcedureExecution,
    Ability.ResultInterpretation
]);

const interpretLinearModelParametersBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel,
    Area.AffineExpressionDependence,
    Area.AverageRateOfChange,
    Area.ConstantTerm,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.Interpretation
]);

const compareShapeAppropriateSummariesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EmpiricalDistributionShape,
    Ability.ProcedureApplicability,
    Ability.ResultInterpretation
]).applyLabelVariants([
    [Area.ArithmeticMean, Area.DataStandardDeviation],
    [Area.Median, Area.InterquartileRange]
]);

const interpretDistributionDifferencesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EmpiricalDistributionShape,
    Area.StatisticalOutlier,
    Ability.ResultInterpretation
]).applyLabelVariants([
    [Area.ArithmeticMean, Area.DataStandardDeviation],
    [Area.Median, Area.InterquartileRange]
]);

const fitNormalModelBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ArithmeticMean,
    Area.DataStandardDeviation,
    Area.NormalDistribution,
    Area.ParameterEstimation,
    Ability.ProcedureExecution
]);

const assessNormalModelBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EmpiricalDistributionShape,
    Area.NormalDistribution,
    Ability.ProcedureApplicability
]);

const estimateNormalPercentagesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NormalDistribution,
    Area.CumulativeDistributionFunction,
    Area.PercentageEquivalence,
    Ability.ProcedureExecution,
    Ability.ResultInterpretation
]).applyLabelVariants([
    [Scope.NumericalCalculator],
    [Scope.Spreadsheet],
    [Scope.DataTable]
]);

const interpretTwoWayRelativeFrequenciesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FrequencyDistribution,
    Area.ConditionalRelativeFrequency,
    Scope.TwoWayTable,
    Ability.Interpretation
]);

const chooseFunctionFamilyBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel,
    Area.AffineExpressionDependence,
    Area.ExponentialExpressionDependence,
    Scope.ScatterPlot,
    Ability.ProcedureApplicability
]);

const fitFunctionToDataBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel,
    Area.ParameterEstimation,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureExecution
]).applyLabelVariants([
    [Area.AffineExpressionDependence],
    [Area.ExponentialExpressionDependence]
]);

const solveWithFittedFunctionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel,
    Area.Equation,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureExecution
]).applyLabelVariants([
    [Area.AffineExpressionDependence],
    [Area.ExponentialExpressionDependence]
]);

const assessFitWithResidualPlotBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel,
    Area.RegressionResidual,
    Area.PointPlotting,
    Ability.VisualArticulation,
    Ability.Evaluation
]);

const fitLinearFunctionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel,
    Area.AffineExpressionDependence,
    Area.ParameterEstimation,
    Scope.ScatterPlot,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureExecution
]);

const computeCorrelationCoefficientBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel,
    Area.AffineExpressionDependence,
    Area.PearsonCorrelation,
    Ability.ProcedureExecution
]).applyLabelVariants([
    [Scope.NumericalCalculator],
    [Scope.Spreadsheet],
    [Scope.StatisticalTool]
]);

const interpretCorrelationCoefficientBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel,
    Area.AffineExpressionDependence,
    Area.PearsonCorrelation,
    Ability.ResultInterpretation
]);

const distinguishCorrelationCausationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AssociationAndCausation,
    Ability.ConceptClassification
]);

const comparativeDistributionSummaries = defineImplementationPackage({
    id: 'comparative-distribution-summaries',
    description:
        'Select summaries suited to distribution shape and interpret differences in center, spread and'
        + ' sensitivity to outliers.',
    generators: [{module: 'comparative-numerical-distributions', strategy: 'new'}],
    views: [
        {module: 'distribution-summary-comparison', strategy: 'new'},
        {module: 'distribution-comparison-interpretation', strategy: 'new'}
    ]
});

const normalModelEstimation = defineImplementationPackage({
    id: 'normal-model-estimation',
    description:
        'Fit and assess a normal model and use a calculator, a spreadsheet or a cumulative table to'
        + ' estimate population percentages.',
    generators: [{module: 'normal-distribution-models', strategy: 'new'}],
    views: [
        {module: 'normal-parameter-fitting', strategy: 'new'},
        {module: 'normal-model-applicability', strategy: 'new'},
        {module: 'normal-area-percentages', strategy: 'new'}
    ]
});

const twoWayRelativeFrequencyInterpretation = defineImplementationPackage({
    id: 'two-way-relative-frequency-interpretation',
    description:
        'Interpret joint, marginal and conditional shares in a labeled two-way table, identifying the'
        + ' correct reference group.',
    generators: [
        {module: 'bivariate-relative-frequency-tables', strategy: 'new'}
    ],
    views: [
        {module: 'two-way-relative-frequency-interpretation', strategy: 'new'}
    ]
});

const bivariateFunctionFitting = defineImplementationPackage({
    id: 'bivariate-function-fitting',
    description:
        'Choose an affine or exponential family, fit its parameters to paired measurements, and use the'
        + ' fitted function to solve a problem.',
    generators: [{module: 'bivariate-measurements', strategy: 'expand'}],
    views: [
        {module: 'linear-model-applicability', strategy: 'expand'},
        {module: 'fit-function-to-data', strategy: 'new'},
        {module: 'bivariate-model-prediction', strategy: 'expand'}
    ]
});

const residualPlotFitAssessment = defineImplementationPackage({
    id: 'residual-plot-fit-assessment',
    description:
        'Plot signed residuals against the predictor and use their pattern and magnitude to assess'
        + ' goodness of fit.',
    generators: [
        {module: 'bivariate-residual-assessment', strategy: 'reuse'}
    ],
    views: [{module: 'residual-plot-fit-assessment', strategy: 'new'}]
});

const pearsonCorrelation = defineImplementationPackage({
    id: 'pearson-correlation',
    description:
        'Compute Pearson’s correlation coefficient with a specified tool and interpret its sign and'
        + ' magnitude in context.',
    generators: [{module: 'bivariate-measurements', strategy: 'expand'}],
    views: [
        {module: 'technology-correlation-computation', strategy: 'new'},
        {module: 'linear-correlation-interpretation', strategy: 'new'}
    ]
});

const associationAndCausation = defineImplementationPackage({
    id: 'association-and-causation',
    description:
        'Classify claims about association and causation using the design that generated the paired'
        + ' data.',
    generators: [{module: 'study-design-cases', strategy: 'new'}],
    views: [{module: 'study-case-classification', strategy: 'new'}]
});

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'S-ID.A.1-construct-numerical-distribution-plot', constructNumericalDistributionPlotBuilder,
        'From the raw observations, stack marks at values, bin frequencies using supplied interval'
        + ' boundaries, or locate the median and quartiles and draw the box and whiskers on the labeled'
        + ' scale.'
    ),
    ...toTargets(
        'S-ID.B.5-construct-two-way-frequency-table', constructTwoWayFrequencyTableBuilder,
        'Provide both category values for each individual and a blank table. Tally joint cells and'
        + ' complete both margins and the grand total.'
    ),
    ...toTargets(
        'S-ID.B.5-assess-categorical-association', assessCategoricalAssociationBuilder,
        'Compute within-group shares for a common category, compare them and state what they suggest'
        + ' about association. Equal shares support a no-association case.'
    ),
    ...toTargets(
        'S-ID.C.7-interpret-linear-model-parameters', interpretLinearModelParametersBuilder,
        'From paired measurements and a fitted equation, explain the modeled response change per unit'
        + ' input and the predicted response at zero. Use the measurement units and qualify extrapolation'
        + ' when zero lies outside the observed range.'
    )
];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'S-ID.A.2-compare-shape-appropriate-summaries',
        compareShapeAppropriateSummariesBuilder, comparativeDistributionSummaries,
        'Show comparable groups, their distributions and units. Require the learner to choose a'
        + ' defensible center/spread pair, justify it from distribution shape and compare both summaries'
        + ' in context.'
    ),
    ...toImplementationTodos(
        'S-ID.A.3-interpret-distribution-differences',
        interpretDistributionDifferencesBuilder, comparativeDistributionSummaries,
        'Ask what the groups’ differences in shape, center and spread mean in context. Show enough'
        + ' information to check how retaining or omitting an extreme value changes the comparison,'
        + ' including cases with little change in a resistant summary.'
    ),
    ...toImplementationTodos(
        'S-ID.A.4-fit-normal-model', fitNormalModelBuilder, normalModelEstimation,
        'Give plausible numerical observations with units and ask for the center and positive scale of'
        + ' the fitted normal distribution. Trace both parameters to the data mean and standard deviation.'
    ),
    ...toImplementationTodos(
        'S-ID.A.4-assess-normal-model', assessNormalModelBuilder, normalModelEstimation,
        'Contrast roughly symmetric unimodal data with substantially skewed or clearly multimodal'
        + ' examples. Require a judgment supported by visible shape and context.'
    ),
    ...toImplementationTodos(
        'S-ID.A.4-estimate-normal-percentages', estimateNormalPercentagesBuilder, normalModelEstimation,
        'Show a fitted mean and positive standard deviation, a threshold or interval, and a calculator'
        + ' input, spreadsheet formula or cumulative lookup table. Ask for the area and its corresponding'
        + ' percentage in the named population. Include tails and intervals with a stated rounding'
        + ' convention.'
    ),
    ...toImplementationTodos(
        'S-ID.B.5-interpret-two-way-relative-frequencies',
        interpretTwoWayRelativeFrequenciesBuilder, twoWayRelativeFrequencyInterpretation,
        'Using one labeled two-way table of counts, explain a joint share, a marginal share and a'
        + ' within-group share. State the event, reference group and denominator for each, and keep row'
        + ' and column conditioning distinct.'
    ),
    ...toImplementationTodos(
        'S-ID.B.6a-choose-function-family', chooseFunctionFamilyBuilder, bivariateFunctionFitting,
        'Show a scatter plot of paired observations in a stated context. Ask whether additive change'
        + ' (linear) or multiplicative change (exponential) suits the pattern and what supports the'
        + ' choice. Allow a poor-fit judgment when warranted.'
    ),
    ...toImplementationTodos(
        'S-ID.B.6a-fit-function-to-data', fitFunctionToDataBuilder, bivariateFunctionFitting,
        'Give paired data and a model family. Require a fitted equation with data-based parameter'
        + ' values and enough evidence to reproduce a reasonable estimate under the stated method.'
    ),
    ...toImplementationTodos(
        'S-ID.B.6a-solve-with-fitted-function', solveWithFittedFunctionBuilder, bivariateFunctionFitting,
        'Show observed pairs, units and a fitted equation. Ask the learner to solve for a modeled'
        + ' quantity in context and report it with its unit.'
    ),
    ...toImplementationTodos(
        'S-ID.B.6b-assess-fit-with-residual-plot',
        assessFitWithResidualPlotBuilder, residualPlotFitAssessment,
        'For measured and predicted values at the same inputs, plot signed residuals against input on'
        + ' separate axes with a visible zero reference. Use pattern, magnitude and context to judge fit.'
        + ' Include curvature as well as a structureless band about zero.'
    ),
    ...toImplementationTodos(
        'S-ID.B.6c-fit-linear-function', fitLinearFunctionBuilder, bivariateFunctionFitting,
        'Show labeled axes and a scattered, approximately linear cloud. Require an estimated slope and'
        + ' intercept and the resulting function. A justified graphical fit and an explicitly specified'
        + ' regression calculation can both produce valid examples.'
    ),
    ...toImplementationTodos(
        'S-ID.C.8-compute-correlation-coefficient', computeCorrelationCoefficientBuilder, pearsonCorrelation,
        'Provide paired observations with nonzero variance on both axes, a fitted line and an'
        + ' appropriate calculator entry, spreadsheet range/formula or statistics-software command. Ask'
        + ' for the signed coefficient and a stated precision.'
    ),
    ...toImplementationTodos(
        'S-ID.C.8-interpret-correlation-coefficient',
        interpretCorrelationCoefficientBuilder, pearsonCorrelation,
        'Give a signed numerical coefficient with the fitted line and data context. Require the'
        + ' direction and strength of the linear association, including weak linear correlation in the'
        + ' presence of a curved pattern.'
    ),
    ...toImplementationTodos(
        'S-ID.C.9-distinguish-correlation-causation',
        distinguishCorrelationCausationBuilder, associationAndCausation,
        'Pair a reported association with a description of how data were collected. Ask which claim the'
        + ' design supports and why, with plausible common causes or randomized assignment made explicit'
        + ' where relevant.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: [
            'S-ID.A.1-construct-numerical-distribution-plot',
            '6.SP.B.4-construct-numerical-distribution-plot'
        ],
        reason:
            'Both require constructing the same dot, histogram and box displays for one numerical'
            + ' variable on a number line. Each asks for all the same construction conventions over the'
            + ' same domain.'
    },
    {
        targets: [
            'S-ID.B.5-assess-categorical-association',
            '8.SP.A.4-assess-conditional-association'
        ],
        reason:
            'Each requires comparing within-group proportions for the same outcome to judge evidence of'
            + ' association between paired categorical variables. Constructing the table and interpreting'
            + ' particular entries remain separate competencies in each file.'
    },
    {
        targets: [
            'S-ID.C.7-interpret-linear-model-parameters',
            '8.SP.A.3-interpret-statistical-model-parameters'
        ],
        reason:
            'Each requires interpreting both the fitted change per input unit and the model value at'
            + ' zero for bivariate numerical data in context. The separate Grade 8 prediction task uses'
            + ' the equation to solve for a numerical estimate.'
    }
];
