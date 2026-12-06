import {random} from '../../lib/random.ts';
import {orderedChanceGroups} from '../../types/problem-guards/chance-process.ts';
import type {ChanceEventAssignment, ChanceLikelihood, ChanceLikelihoodInterpretationProblem, ChanceLikelihoodOrderProblem, ChanceSpinner} from '../../types/problems.ts';
import {makeSignedRational} from '../number/signed-rational-helpers.ts';

const colors = ['Blue', 'Red', 'Green', 'Yellow', 'Orange', 'Purple'] as const;
export {colors as spinnerColors};
export type Weights = readonly [number, number, number, number];
export const likelihoodWeights = [[1, 4, 6, 9], [2, 3, 5, 10], [3, 2, 4, 11], [1, 3, 6, 10], [2, 2, 5, 11],
    [3, 3, 5, 9]] as const satisfies readonly Weights[];
export const orderWeights = [[2, 4, 4, 10], [3, 3, 5, 9], [1, 5, 7, 7], [2, 6, 6, 6]] as const satisfies readonly Weights[];
export const colorOffsets = [0, 1, 2, 3, 4, 5];
const all = [0, 1, 2, 3] as const;
export const likelihoods = ['impossible', 'near-zero', 'near-half', 'near-one', 'certain'] as const satisfies readonly ChanceLikelihood[];

export const drawChanceOption = <Value>(values: readonly Value[]): Value => values[Math.floor(random() * values.length)]!;

export function spinner(weights: Weights, offset: number): ChanceSpinner {
    return {kind: 'spinner', outcomes: weights.map((weight, index) => {
        const label = colors[(index + offset) % colors.length]!;
        return {id: label.toLowerCase(), label, probability: makeSignedRational(weight, 20)};
    })};
}

export function event(experiment: ChanceSpinner, weights: Weights, id: string, outcomeIndices: readonly number[], label?: string): ChanceEventAssignment {
    const probability = makeSignedRational(outcomeIndices.reduce((total, index) => total + weights[index]!, 0), 20);
    const choice = label ?? outcomeIndices.map(index => experiment.outcomes[index]!.label.toLowerCase()).join(' or ');
    return {id, label: `Land on ${choice}`, outcomeIndices, probability};
}

export function interpretLikelihood(weights: Weights, offset: number, likelihood: ChanceLikelihood):
    ChanceLikelihoodInterpretationProblem {
    const experiment = spinner(weights, offset);
    const subsets = {impossible: [], 'near-zero': [0], 'near-half': [3], 'near-one': [1, 2, 3], certain: all} as const;
    const label = likelihood === 'impossible' ? colors[(offset + all.length) % colors.length]!.toLowerCase()
        : likelihood === 'certain' ? 'any of the listed colors' : undefined;
    return {kind: 'chance-process', profile: 'interpret-likelihood', experiment,
        assignment: event(experiment, weights, 'event', subsets[likelihood], label), likelihood};
}

export function orderLikelihood(weights: Weights, offset: number, order: readonly number[]):
    ChanceLikelihoodOrderProblem {
    const experiment = spinner(weights, offset);
    const assignments = order.map(index => event(experiment, weights, experiment.outcomes[index]!.id, [index]));
    return {kind: 'chance-process', profile: 'order-likelihood', experiment, assignments, ascending: orderedChanceGroups(assignments)};
}
