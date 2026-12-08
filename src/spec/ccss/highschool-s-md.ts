import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

// Using Probability to Make Decisions (S-MD)

const defineRandomVariableBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RandomVariable,
    Area.SampleSpace,
    Ability.ConceptSpecification
]);

const graphDistributionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityMassFunction,
    Ability.VisualArticulation
]).applyLabelVariants([
    [Scope.ProbabilityHistogram],
    [Scope.BarGraph]
]);

const calculateExpectationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExpectedValue,
    Ability.ProcedureExecution
]);

const interpretExpectationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExpectedValue,
    Ability.ResultInterpretation
]);

const deriveTheoreticalDistributionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityMassFunction,
    Area.ProbabilityModel,
    Scope.ComputedEvidence,
    Ability.ProcedureExecution
]);

const findTheoreticalExpectationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExpectedValue,
    Area.ProbabilityModel,
    Scope.ComputedEvidence,
    Ability.ProcedureExecution
]);

const developEmpiricalDistributionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityMassFunction,
    Area.RelativeFrequency,
    Scope.ObservedDataEvidence,
    Ability.ProcedureExecution
]);

const findEmpiricalExpectationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExpectedValue,
    Area.RelativeFrequency,
    Scope.ObservedDataEvidence,
    Ability.ProcedureExecution
]);

const compareExpectedValuesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExpectedValue,
    Area.NumericOrder,
    Ability.Evaluation
]);

const makeFairDecisionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DiscreteUniformDistribution,
    Ability.ProcedureApplicability,
    Ability.ProcedureExecution
]);

const finiteRandomVariableModels = defineImplementationPackage({
    id: 'finite-random-variable-models',
    description:
        'Define finite random variables, construct their distributions from theoretical or empirical'
        + ' probabilities, and compute and interpret expectations.',
    generators: [{module: 'finite-random-variable', strategy: 'new'}],
    views: [
        {module: 'random-variable-definition', strategy: 'new'},
        {module: 'probability-distribution-graph', strategy: 'new'},
        {module: 'finite-expectation-calculation', strategy: 'new'},
        {module: 'expectation-interpretation', strategy: 'new'},
        {module: 'discrete-distribution-construction', strategy: 'new'}
    ]
});

const expectedValueStrategyComparison = defineImplementationPackage({
    id: 'expected-value-strategy-comparison',
    description:
        'Compare the expected costs or returns of the available actions under their payoff schedules.',
    generators: [{module: 'decision-payoff-model', strategy: 'new'}],
    views: [{module: 'expected-strategy-comparison', strategy: 'new'}]
});

const expectedGamePayoffBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExpectedValue,
    Scope.GameOfChancePayoff,
    Ability.ProcedureExecution
]);

const analyzeDecisionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilisticDecisionAnalysis,
    Area.NumericOrder,
    Ability.Evaluation
]).applyLabelVariants([
    [Area.ProbabilityEvent],
    [Area.ConditionalProbability, Ability.ProcedureExecution],
    [Area.AdditionProbabilityRule, Ability.ProcedureExecution],
    [Area.ExpectedValue, Ability.ProcedureExecution]
]);

const fairRandomDecisions = defineImplementationPackage({
    id: 'fair-random-decisions',
    description:
        'Evaluate the selection probabilities of candidate allocation procedures and apply a fair rule'
        + ' to a supplied draw.',
    generators: [{module: 'random-allocation-rule', strategy: 'new'}],
    views: [{module: 'fair-decision-procedure', strategy: 'new'}]
});

const gameOfChancePayoffs = defineImplementationPackage({
    id: 'game-of-chance-payoffs',
    description: 'Pair chance outcomes with player payoffs and calculate the expected net return.',
    generators: [{module: 'decision-payoff-model', strategy: 'expand'}],
    views: [{module: 'finite-expectation-calculation', strategy: 'expand'}]
});

const probabilityBasedDecisions = defineImplementationPackage({
    id: 'probability-based-decisions',
    description: 'Judge alternatives by the probabilities of their consequences and a stated objective.',
    generators: [{module: 'decision-payoff-model', strategy: 'expand'}],
    views: [{module: 'probability-decision-judgment', strategy: 'new'}]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'S-MD.A.1-define-random-variable', defineRandomVariableBuilder, finiteRandomVariableModels,
        'Give the quantity of interest and the possible outcomes. Ask the learner to write a rule or'
        + ' fill in the value for each outcome. Distinct outcomes may receive the same value.'
    ),
    ...toImplementationTodos(
        'S-MD.A.1-graph-distribution', graphDistributionBuilder, finiteRandomVariableModels,
        'Provide the distribution or enough information to derive it. Ask the learner to draw the'
        + ' graph. Use probability area in a histogram or separated, labeled value categories with heights'
        + ' equal to their probabilities in a bar graph. Identify the variable, values and probability'
        + ' scale.'
    ),
    ...toImplementationTodos(
        'S-MD.A.2-calculate-expectation', calculateExpectationBuilder, finiteRandomVariableModels,
        'Give values and probabilities, including unequal weights. Ask for the weighted mean in the'
        + ' units of the random variable.'
    ),
    ...toImplementationTodos(
        'S-MD.A.2-interpret-expectation', interpretExpectationBuilder, finiteRandomVariableModels,
        'Ask what the supplied expectation means. The answer relates it to probability-weighted balance'
        + ' or the long-run average under repeated independent plays of the same model. Include a mean'
        + ' that no single play can attain.'
    ),
    ...toImplementationTodos(
        'S-MD.A.3-derive-theoretical-distribution',
        deriveTheoreticalDistributionBuilder, finiteRandomVariableModels,
        'Supply a trial rule, model probabilities and a numerical outcome rule. Ask for every value and'
        + ' its probability. Group outcomes with the same value and account for their total probability.'
    ),
    ...toImplementationTodos(
        'S-MD.A.3-find-theoretical-expectation',
        findTheoreticalExpectationBuilder, finiteRandomVariableModels,
        'Show the scoring rule and how the model supplies the weights. Ask for the expected score,'
        + ' including every possible score and its modeled probability.'
    ),
    ...toImplementationTodos(
        'S-MD.A.4-develop-empirical-distribution',
        developEmpiricalDistributionBuilder, finiteRandomVariableModels,
        'Give recorded values or counts and the source of the observations. Ask the learner to turn'
        + ' those counts into a probability for each distinct value using the observed total.'
    ),
    ...toImplementationTodos(
        'S-MD.A.4-find-empirical-expectation', findEmpiricalExpectationBuilder, finiteRandomVariableModels,
        'Require an estimate per observation from the observed counts and the values they represent.'
        + ' State the empirical basis and report the mean in the original units.'
    ),
    ...toImplementationTodos(
        'S-MD.B.5a-find-expected-game-payoff', expectedGamePayoffBuilder, gameOfChancePayoffs,
        'Give the chances and payoffs in a game. Subtract the entry fee from gross returns when'
        + ' applicable, weight every net gain or loss by its probability, and report the expected'
        + ' payoff per play in money, points or the stated units.'
    ),
    ...toImplementationTodos(
        'S-MD.B.5b-compare-expected-values', compareExpectedValuesBuilder, expectedValueStrategyComparison,
        'Identify the alternatives, their payoff schedules and the outcome probabilities. Ask for a'
        + ' choice justified by comparing expected returns or expected costs with the correct units and'
        + ' direction.'
    ),
    ...toImplementationTodos(
        'S-MD.B.6-make-fair-decision', makeFairDecisionBuilder, fairRandomDecisions,
        'Show candidate allocation rules and their random source. Ask which rule gives every candidate'
        + ' the same chance and use it with a supplied draw to make the decision. Include a plausible rule'
        + ' that gives equal chances to the drawn numbers but unequal chances to the candidates.'
    ),
    ...toImplementationTodos(
        'S-MD.B.7-analyze-probabilistic-decision', analyzeDecisionBuilder, probabilityBasedDecisions,
        'Link each action to the chances of its outcomes. Order the probabilities of meeting a goal,'
        + ' or the expected costs, including the benchmark where one is given. Justify the decision.'
        + ' Use given event probabilities directly or require the calculation of a conditional'
        + ' probability, the probability of a union or an expectation in the corresponding profile.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
