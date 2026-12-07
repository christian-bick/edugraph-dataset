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

// Making Inferences and Justifying Conclusions (S-IC)

const estimateSurveyParameterBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ParameterEstimation,
    Area.SimpleRandomSampling,
    Ability.InductiveReasoning
]);

const explainRandomSampleInferenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SampleStatistic,
    Area.PopulationParameter,
    Area.SimpleRandomSampling,
    Ability.ProcedureUnderstanding
]);

const assessGeneratingModelBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityModel,
    Area.SamplingDistribution,
    Ability.HypothesisValidation
]).applyLabelVariants([
    [Scope.ComputedEvidence],
    [Area.SamplingSimulation, Scope.SimulationEvidence]
]);

// Issue #105 proposes a survey Area. The reviewed v0.39.0 study-design tasks already have eligible labels.
const recognizeStudyTypesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SamplingDesign,
    Area.RandomizedExperiment,
    Area.ObservationalStudy,
    Ability.ConceptClassification
]);

const explainStudyRandomizationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SamplingDesign,
    Area.RandomizedExperiment,
    Area.ObservationalStudy,
    Ability.ProcedureUnderstanding
]);

const developSimulatedMarginOfErrorBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SamplingSimulation,
    Area.MarginOfError,
    Scope.SimulationEvidence,
    Ability.ProcedureExecution
]).applyLabelVariants([
    [Area.ArithmeticMean],
    [Area.RelativeFrequency]
]);

const compareRandomizedTreatmentsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RandomizedExperiment,
    Area.Difference,
    Ability.ProcedureExecution,
    Ability.ResultInterpretation
]).applyLabelVariants([
    [Area.ArithmeticMean],
    [Area.RelativeFrequency]
]);

const assessRandomizedTreatmentSignificanceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RandomizedExperiment,
    Area.RandomizationTest,
    Scope.SimulationEvidence,
    Ability.HypothesisValidation
]);

const evaluateDataReportBuilder = new DatasetPermutationBuilder().addLabels([
    Scope.ObservedDataEvidence,
    Ability.PlausibilityEvaluation
]).applyLabelVariants([
    [Area.SamplingDesign],
    [Area.AssociationAndCausation],
    [Area.MarginOfError]
]);

const randomSampleInference = defineImplementationPackage({
    id: 'random-sample-inference',
    description:
        'Explain how a statistic from a random sample informs a population parameter and why estimates'
        + ' vary.',
    generators: [{module: 'sample-parameter-estimates', strategy: 'expand'}],
    views: [{module: 'sample-inference-explanation', strategy: 'new'}]
});

const modelConsistencyWithReference = defineImplementationPackage({
    id: 'model-consistency-with-reference',
    description:
        'Judge an observed statistic against an exact or simulated reference distribution under a'
        + ' specified probability model.',
    generators: [{module: 'model-reference-outcomes', strategy: 'new'}],
    views: [{module: 'model-consistency-judgment', strategy: 'new'}]
});

const studyDesignDistinctions = defineImplementationPackage({
    id: 'study-design-distinctions',
    description:
        'Recognize study design features and explain how random selection and random treatment'
        + ' assignment affect conclusions.',
    generators: [{module: 'study-design-cases', strategy: 'expand'}],
    views: [
        {module: 'study-case-classification', strategy: 'expand'},
        {module: 'study-randomization-explanation', strategy: 'new'}
    ]
});

const samplingMarginOfError = defineImplementationPackage({
    id: 'sampling-margin-of-error',
    description:
        'Use simulated repeated samples and a stated coverage fraction to estimate a margin of error'
        + ' for a sample mean or proportion.',
    generators: [{module: 'sampling-error-simulations', strategy: 'new'}],
    views: [{module: 'simulated-margin-construction', strategy: 'new'}]
});

const randomizedTreatmentComparison = defineImplementationPackage({
    id: 'randomized-treatment-comparison',
    description:
        'Compare treatment groups and use simulated random reassignments to assess the significance of'
        + ' an observed difference.',
    generators: [{module: 'randomized-treatment-outcomes', strategy: 'new'}],
    views: [
        {module: 'treatment-outcome-comparison', strategy: 'new'},
        {module: 'treatment-randomization-test', strategy: 'new'}
    ]
});

const statisticalReportEvaluation = defineImplementationPackage({
    id: 'statistical-report-evaluation',
    description:
        'Assess reported claims about populations, causes or precision against the study design,'
        + ' observed data or margin of error. Use sampling frames for population claims, study designs'
        + ' for causal claims and sampling simulations for assertions about precision.',
    generators: [
        {module: 'population-sampling-frames', strategy: 'expand'},
        {module: 'study-design-cases', strategy: 'expand'},
        {module: 'sampling-error-simulations', strategy: 'expand'}
    ],
    views: [{module: 'statistical-report-critique', strategy: 'new'}]
});

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'S-IC.B.4-estimate-survey-parameter', estimateSurveyParameterBuilder,
        'Give a named population, a simple random sample of its members and their numerical or yes/no'
        + ' responses. Ask for the population mean or proportion that the sample supports and state the'
        + ' conclusion as tentative.'
    )
];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'S-IC.A.1-explain-random-sample-inference',
        explainRandomSampleInferenceBuilder, randomSampleInference,
        'Show a named population, a random selection procedure and the resulting statistic. Ask how the'
        + ' statistic informs the unknown population parameter and why another draw might change the'
        + ' conclusion.'
    ),
    ...toImplementationTodos(
        'S-IC.A.2-assess-generating-model', assessGeneratingModelBuilder, modelConsistencyWithReference,
        'Give the model, observation protocol, outcome statistic and observed value. Supply exact model'
        + ' frequencies/probabilities or a record of replicated runs using the same sample size and'
        + ' protocol. Ask whether results at least this unusual give reason to question the model.'
    ),
    ...toImplementationTodos(
        'S-IC.B.3-recognize-study-types', recognizeStudyTypesBuilder, studyDesignDistinctions,
        'State what each study aims to learn, who was selected, what was recorded and whether'
        + ' investigators assigned a treatment. Ask which design features apply and what evidence supports'
        + ' each answer. Include a sample survey that is also observational and an experiment that uses a'
        + ' questionnaire to measure outcomes.'
    ),
    ...toImplementationTodos(
        'S-IC.B.3-explain-study-randomization', explainStudyRandomizationBuilder, studyDesignDistinctions,
        'Describe how units entered each study and how any treatments were assigned. Ask whether chance'
        + ' governed selection, treatment assignment, both or neither. Have learners explain which'
        + ' population the results can inform and what the design supports about treatment effects.'
        + ' Include randomly sampled units with observed exposures and volunteers randomly assigned to'
        + ' treatments.'
    ),
    ...toImplementationTodos(
        'S-IC.B.4-develop-simulated-margin-of-error',
        developSimulatedMarginOfErrorBuilder, samplingMarginOfError,
        'State a random sampling model, the sample size, its modeled mean or proportion, the survey'
        + ' estimate, and a desired coverage fraction. Use replicated estimates to find the smallest'
        + ' radius covering at least the stated fraction of absolute estimation errors. Apply that radius'
        + ' to the survey estimate and state the model assumptions for using it.'
    ),
    ...toImplementationTodos(
        'S-IC.B.5-compare-randomized-treatments',
        compareRandomizedTreatmentsBuilder, randomizedTreatmentComparison,
        'Show random assignment, the treatment labels and group outcomes. Ask for a signed difference'
        + ' in means or success proportions and its meaning for the participating groups, including the'
        + ' direction and units.'
    ),
    ...toImplementationTodos(
        'S-IC.B.5-assess-randomized-treatment-significance',
        assessRandomizedTreatmentSignificanceBuilder, randomizedTreatmentComparison,
        'Give the original allocation rule, the observed group difference and a simulated reference'
        + ' distribution under a specified no-effect claim. Show which tail or tails the question uses and'
        + ' the decision criterion. Ask whether the observed difference is significant and request the'
        + ' simulated tail evidence.'
    ),
    ...toImplementationTodos(
        'S-IC.B.6-evaluate-data-report', evaluateDataReportBuilder, statisticalReportEvaluation,
        'Supply a short attributed report, the relevant study design or interval, and its data. Ask'
        + ' whether its claim is warranted and which evidence supports that judgment. Vary population'
        + ' generalizations, causal claims and the precision claimed for an estimate. Include warranted as'
        + ' well as overreaching claims.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: [
            'S-IC.B.4-estimate-survey-parameter',
            '7.SP.A.2-infer-population-characteristic'
        ],
        reason:
            'Each uses the responses of a simple random sample to estimate a population mean or'
            + ' proportion and states the estimate as a tentative conclusion about the population.'
            + ' Developing a margin of error by simulation remains a separate S-IC definition. The Grade 7'
            + ' range of repeated estimates remains a separate Grade 7 definition.'
    }
];
