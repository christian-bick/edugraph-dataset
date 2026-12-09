import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

// Conditional Probability and the Rules of Probability (S-CP)

const constructTwoWayFrequencyTableBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FrequencyDistribution,
    Scope.TwoWayTable,
    Ability.VisualArticulation
]);

const interpretTwoWayFrequencyTableBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FrequencyDistribution,
    Scope.TwoWayTable,
    Ability.Interpretation
]);

const describeEventByAttributesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityEvent,
    Area.SampleSpace,
    Area.SubsetIdentification,
    Ability.ConceptSpecification
]);

const describeEventSetOperationsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityEvent,
    Area.SampleSpace,
    Ability.ConceptSpecification
]).applyLabelVariants([
    [Area.SetUnion],
    [Area.SetIntersection],
    [Area.SetComplement]
]);

const testIndependenceByProductBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EventIndependence,
    Ability.ProcedureExecution,
    Ability.ConceptClassification
]);

const explainConditionalProbabilityRatioBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ConditionalProbability,
    Ability.ProcedureUnderstanding
]);

const interpretIndependenceUnderConditioningBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EventIndependence,
    Area.ConditionalProbability,
    Ability.Interpretation
]);

const decideIndependenceFromFrequencyTableBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FrequencyDistribution,
    Area.EventIndependence,
    Scope.TwoWayTable,
    Ability.ProcedureExecution,
    Ability.ConceptClassification
]);

const estimateConditionalProbabilityFromTableBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ConditionalRelativeFrequency,
    Area.ConditionalProbability,
    Scope.TwoWayTable,
    Ability.ProcedureExecution,
    Ability.ResultInterpretation
]);

const explainEverydayConditioningBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ConditionalProbability,
    Ability.ConceptClassification,
    Ability.TextualArticulation
]);

const explainEverydayIndependenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EventIndependence,
    Ability.ConceptClassification,
    Ability.TextualArticulation
]);

const findAndInterpretConditionalProbabilityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ClassicalProbability,
    Area.ConditionalProbability,
    Ability.ProcedureExecution,
    Ability.ResultInterpretation
]);

const applyEventAdditionRuleBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AdditionProbabilityRule,
    Area.DiscreteUniformDistribution,
    Ability.ProcedureExecution,
    Ability.ResultInterpretation
]);

const applyEventMultiplicationRuleBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MultiplicationProbabilityRule,
    Area.DiscreteUniformDistribution,
    Ability.ProcedureExecution,
    Ability.ResultInterpretation
]);

const computeCompoundProbabilitiesByCountingBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ClassicalProbability,
    Ability.ProcedureIdentification,
    Ability.ProcedureExecution
]).applyLabelVariants([
    [Area.OrderedSelectionWithoutRepetition],
    [Area.PermutationCounting],
    [Area.BinomialCoefficient]
]);

const solveSelectionCountProblemsBuilder = new DatasetPermutationBuilder().addLabels([
    Ability.ProcedureIdentification,
    Ability.ProcedureExecution
]).applyLabelVariants([
    [Area.OrderedSelectionWithoutRepetition],
    [Area.PermutationCounting],
    [Area.BinomialCoefficient]
]);

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'S-CP.A.4-construct-two-way-frequency-table', constructTwoWayFrequencyTableBuilder,
        'Each person has both category labels. The learner tallies their intersections into a blank'
        + ' table with labeled axes and completes its row and column margins.'
    ),
    ...toTargets(
        'S-CP.A.4-interpret-two-way-frequency-table', interpretTwoWayFrequencyTableBuilder,
        'A filled count table highlights a cell. The learner explains whom it counts and how the row'
        + ' total changes the group under discussion.'
    ),
    ...toTargets(
        'S-CP.A.2-test-independence-by-product', testIndependenceByProductBuilder,
        'Give compatible exact marginal and joint probabilities. Multiply the margins, compare with the'
        + ' intersection and use the defining equality to classify the events. Include models with both'
        + ' outcomes of the test.'
    ),
    ...toTargets(
        'S-CP.A.3-explain-conditional-probability-ratio',
        explainConditionalProbabilityRatioBuilder,
        'Explain why the joint probability is divided by the positive probability of the conditioning'
        + ' event. A mass diagram or table makes visible which outcomes remain and why their masses must'
        + ' be rescaled.'
    ),
    ...toTargets(
        'S-CP.A.3-interpret-independence-under-conditioning',
        interpretIndependenceUnderConditioningBuilder,
        'Relate P(A given B) to P(A) and P(B given A) to P(B) in the same model with positive margins.'
        + ' Explain why knowing either event leaves the chance of the other unchanged for independent'
        + ' events.'
    ),
    ...toTargets(
        'S-CP.A.5-explain-everyday-conditioning',
        explainEverydayConditioningBuilder,
        'In a short everyday scenario, identify which chance statement conditions on the given group.'
        + ' Explain its meaning in plain language and distinguish the reversed condition using the named'
        + ' groups.'
    ),
    ...toTargets(
        'S-CP.A.5-explain-everyday-independence',
        explainEverydayIndependenceBuilder,
        'From stated everyday chance information, recognize whether learning the first outcome changes'
        + ' the chance of the second. Explain the classification in ordinary words. Include dependent'
        + ' examples as well.'
    ),
    ...toTargets(
        'S-CP.B.6-find-and-interpret-conditional-probability',
        findAndInterpretConditionalProbabilityBuilder,
        'A finite model identifies equally likely elementary outcomes. Restrict to B, count the'
        + ' outcomes in B that also satisfy A, form the fraction and explain it as the chance of A given'
        + ' B.'
    ),
    ...toTargets(
        'S-CP.B.7-apply-event-addition-rule', applyEventAdditionRuleBuilder,
        'Show why the elementary outcomes are equally likely. Compute the probability of inclusive “or”'
        + ' from the margins and overlap. Interpret the resulting chance in the named model. Include'
        + ' genuinely overlapping events and a disjoint case.'
    ),
    ...toTargets(
        'S-CP.B.8-apply-event-multiplication-rule',
        applyEventMultiplicationRuleBuilder,
        'In an explicit uniform elementary-outcome model, multiply a marginal by the probability of the'
        + ' other event given the first. Account for both conditioning orders and interpret the joint'
        + ' chance. Include dependent events for which multiplying the two margins would fail.'
    ),
    ...toTargets(
        'S-CP.A.4-decide-independence-from-frequency-table',
        decideIndependenceFromFrequencyTableBuilder,
        'Select uniformly from the recorded individuals. Use a joint count and its margins to compare a'
        + ' joint probability with the product of the margins, then decide independence for that finite'
        + ' selection model.'
    ),
    ...toTargets(
        'S-CP.A.4-estimate-conditional-probability-from-table',
        estimateConditionalProbabilityFromTableBuilder,
        'State the sampling context. Divide the intersection count by the conditioning group count.'
        + ' Identify the event and subgroup for which this observed fraction estimates a probability. Vary'
        + ' row and column conditioning with positive denominators.'
    ),
    ...toTargets(
        'S-CP.A.1-describe-event-by-attributes', describeEventByAttributesBuilder,
        'Given a finite outcome universe with attributes and a highlighted subset, state a membership'
        + ' rule that selects exactly that subset. For a numbered spinner, “an even number” must account'
        + ' for every selected and unselected sector.'
    ),
    ...toTargets(
        'S-CP.A.1-describe-event-set-operations', describeEventSetOperationsBuilder,
        'Given named input events and a specified subset, describe it using inclusive “or,” “and” or'
        + ' “not.” The universe determines a complement. Show overlapping and exclusive members where'
        + ' needed to disambiguate union and intersection.'
    ),
    ...toTargets(
        'S-CP.B.9-compute-compound-probabilities-by-counting',
        computeCompoundProbabilitiesByCountingBuilder,
        'Decide whether order matters, then count favorable and total outcomes on the same equally'
        + ' likely basis. A random podium assigns distinct places, a shuffled lineup arranges all'
        + ' entrants, and a random committee selects a subset.'
    ),
    ...toTargets(
        'S-CP.B.9-solve-selection-count-problems',
        solveSelectionCountProblemsBuilder,
        'In a chance situation, determine how many allowable arrangements or groups meet the event'
        + ' condition, for example committees with a designated member. Explain the role of order and'
        + ' apply the counting method. The requested result is a number of configurations.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: [
            'S-CP.A.4-construct-two-way-frequency-table',
            'S-ID.B.5-construct-two-way-frequency-table'
        ],
        reason:
            'Both ask the learner to tally paired categories for the same observations and construct'
            + ' the joint and marginal counts. Either completed task demonstrates the entire'
            + ' table-construction competency of the other. S-CP addresses probability and independence'
            + ' separately. S-ID addresses relative frequencies and association separately.'
    }
];
