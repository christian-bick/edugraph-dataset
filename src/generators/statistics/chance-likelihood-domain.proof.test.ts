import {expect, it} from 'vitest';
import {isChanceProcessProblem} from '../../types/problem-guards/chance-process.ts';
import {colorOffsets, interpretLikelihood, likelihoods, likelihoodWeights, orderLikelihood, orderWeights} from './chance-process-domain.ts';

const orders = [0, 1, 2, 3].flatMap(first => [0, 1, 2, 3].filter(second => first !== second).flatMap(second =>
    [0, 1, 2, 3].filter(third => third !== first && third !== second).map(third => [first, second, third, 6 - first - second - third])));

it('proves every C.5 interpretation case against exact assigned mass and listed outcomes', () => {
    for (const weights of likelihoodWeights) {
        for (const offset of colorOffsets) {
            for (const meaning of likelihoods) {
                const data = interpretLikelihood(weights, offset, meaning);
                expect(isChanceProcessProblem(data)).toBe(true);
                const {outcomes} = data.experiment;
                const {outcomeIndices, label, probability} = data.assignment;
                expect(outcomes.every(outcome => outcome.probability.numerator > 0)).toBe(true);
                expect(weights.reduce((sum, weight) => sum + weight, 0)).toBe(20);
                const total = outcomeIndices.reduce((sum, index) => sum + weights[index]!, 0);
                expect(probability.numerator * 20).toBe(probability.denominator * total);
                expect(total).toBe(({impossible: 0, 'near-zero': weights[0], 'near-half': weights[3], 'near-one': 20 - weights[0], certain: 20})[meaning]);
                expect(data.likelihood).toBe(meaning);
                if (meaning === 'impossible') expect(outcomes.every(outcome => !label.endsWith(outcome.label.toLowerCase()))).toBe(true);
                if (meaning === 'certain') expect(outcomeIndices).toEqual([0, 1, 2, 3]);
                if (meaning === 'near-zero' || meaning === 'near-half' || meaning === 'near-one') {
                    expect(label).toBe(`Land on ${outcomeIndices.map(index => outcomes[index]!.label.toLowerCase()).join(' or ')}`);
                }
            }
        }
    }
});

it('proves every C.5 ordering permutation covers all known event masses in exact tied groups', () => {
    expect(orders).toHaveLength(24);
    for (const weights of orderWeights) {
        for (const offset of colorOffsets) {
            for (const order of orders) {
                const data = orderLikelihood(weights, offset, order);
                expect(isChanceProcessProblem(data)).toBe(true);
                expect(data.assignments.map(assignment => assignment.outcomeIndices[0])).toEqual(order);
                const positiveMasses = [...new Set(weights)].sort((a, b) => a - b);
                expect(data.ascending).toEqual(positiveMasses.map(weight => data.assignments
                    .filter(assignment => weights[assignment.outcomeIndices[0]!] === weight).map(assignment => assignment.id)));
                expect(data.ascending.some(tie => tie.length > 1)).toBe(true);
            }
        }
    }
});
