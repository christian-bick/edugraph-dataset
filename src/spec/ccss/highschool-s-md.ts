import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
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

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'S-MD.A.1-define-random-variable', defineRandomVariableBuilder,
        'Give the quantity of interest and the possible outcomes. Ask the learner to write a rule or'
        + ' fill in the value for each outcome. Distinct outcomes may receive the same value.'
    ),
    ...toTargets(
        'S-MD.A.1-graph-distribution', graphDistributionBuilder,
        'Provide the distribution or enough information to derive it. Ask the learner to draw the'
        + ' graph. Use probability area in a histogram or separated, labeled value categories with heights'
        + ' equal to their probabilities in a bar graph. Identify the variable, values and probability'
        + ' scale.'
    ),
    ...toTargets(
        'S-MD.A.2-calculate-expectation', calculateExpectationBuilder,
        'Give values and probabilities, including unequal weights. Ask for the weighted mean in the'
        + ' units of the random variable.'
    ),
    ...toTargets(
        'S-MD.A.2-interpret-expectation', interpretExpectationBuilder,
        'Ask what the supplied expectation means. The answer relates it to probability-weighted balance'
        + ' or the long-run average under repeated independent plays of the same model. Include a mean'
        + ' that no single play can attain.'
    ),
    ...toTargets(
        'S-MD.A.3-derive-theoretical-distribution',
        deriveTheoreticalDistributionBuilder,
        'Supply a trial rule, model probabilities and a numerical outcome rule. Ask for every value and'
        + ' its probability. Group outcomes with the same value and account for their total probability.'
    ),
    ...toTargets(
        'S-MD.A.3-find-theoretical-expectation',
        findTheoreticalExpectationBuilder,
        'Show the scoring rule and how the model supplies the weights. Ask for the expected score,'
        + ' including every possible score and its modeled probability.'
    ),
    ...toTargets(
        'S-MD.A.4-develop-empirical-distribution',
        developEmpiricalDistributionBuilder,
        'Give recorded values or counts and the source of the observations. Ask the learner to turn'
        + ' those counts into a probability for each distinct value using the observed total.'
    ),
    ...toTargets(
        'S-MD.A.4-find-empirical-expectation', findEmpiricalExpectationBuilder,
        'Require an estimate per observation from the observed counts and the values they represent.'
        + ' State the empirical basis and report the mean in the original units.'
    ),
    ...toTargets(
        'S-MD.B.5a-find-expected-game-payoff', expectedGamePayoffBuilder,
        'Give the chances and payoffs in a game. Subtract the entry fee from gross returns when'
        + ' applicable, weight every net gain or loss by its probability, and report the expected'
        + ' payoff per play in money, points or the stated units.'
    ),
    ...toTargets(
        'S-MD.B.5b-compare-expected-values', compareExpectedValuesBuilder,
        'Identify the alternatives, their payoff schedules and the outcome probabilities. Ask for a'
        + ' choice justified by comparing expected returns or expected costs with the correct units and'
        + ' direction.'
    ),
    ...toTargets(
        'S-MD.B.6-make-fair-decision', makeFairDecisionBuilder,
        'Show candidate allocation rules and their random source. Ask which rule gives every candidate'
        + ' the same chance and use it with a supplied draw to make the decision. Include a plausible rule'
        + ' that gives equal chances to the drawn numbers but unequal chances to the candidates.'
    ),
    ...toTargets(
        'S-MD.B.7-analyze-probabilistic-decision', analyzeDecisionBuilder,
        'Link each action to the chances of its outcomes. Order the probabilities of meeting a goal,'
        + ' or the expected costs, including the benchmark where one is given. Justify the decision.'
        + ' Use given event probabilities directly or require the calculation of a conditional'
        + ' probability, the probability of a union or an expectation in the corresponding profile.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
