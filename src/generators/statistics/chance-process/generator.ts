import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ChanceProcessProblem} from '../../../types/problems.ts';
import {colorOffsets, interpretLikelihood, likelihoods, likelihoodWeights, orderLikelihood, orderWeights} from './domain.ts';
import {cubeEvents, estimateObserved, estimateSimulated, modelAndFrequencies, validationWeights} from './frequency-domain.ts';
import {ChanceProcessGeneratorSchema, type ChanceProcessGeneratorConfig} from './spec.ts';
import {constructUniformModel, uniformEventProbability, uniformEventSizes, uniformRules, uniformSizes} from './uniform-domain.ts';

const generatorId = 'chance-process';
const draw = <Value>(values: readonly Value[]): Value => values[Math.floor(random() * values.length)]!;
const batchTotals = [24, 27, 30];
const observedWeights = [[2, 1, 2, 1, 2, 2], [1, 2, 1, 2, 1, 3], [3, 2, 1, 1, 1, 2]] as const;

function sampleOutcomes(weights: readonly number[], count: number): number[] {
    let total = 0;
    const cumulative = weights.map(weight => (total += weight));
    return Array.from({length: count}, () => {
        const ticket = Math.floor(random() * total);
        return cumulative.findIndex(end => ticket < end);
    });
}

/** Select contrasting classroom records without using a cutoff as a test of statistical significance. */
function comparedSample(weights: readonly number[], changed: boolean): number[] | null {
    for (let attempt = 0; attempt < 32; attempt++) {
        const outcomes = sampleOutcomes(weights, changed ? 45 : 40);
        const counts = weights.map((_, index) => outcomes.filter(outcome => outcome === index).length);
        if (changed ? counts[0]! >= 14 : counts.every((count, index) => Math.abs(count - 2 * weights[index]!) <= 3)) return outcomes;
    }
    return null;
}

function uniformCubeDigits(goal: number): number[] | null {
    const digits: number[] = [];
    let completed = 0;
    for (let index = 0; index < 60 && completed < goal; index++) {
        const digit = Math.floor(random() * 10);
        digits.push(digit);
        if (digit < 6) completed++;
    }
    return completed === goal ? digits : null;
}

function shuffledIndices(size: number): number[] {
    const order = Array.from({length: size}, (_, index) => index);
    for (let index = order.length - 1; index > 0; index--) {
        const other = Math.floor(random() * (index + 1));
        [order[index], order[other]] = [order[other]!, order[index]!];
    }
    return order;
}

export class ChanceProcessGenerator implements ProblemGenerator<ChanceProcessProblem, ChanceProcessGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = ChanceProcessGeneratorSchema;

    generate(config: ChanceProcessGeneratorConfig): ProblemStub<ChanceProcessProblem> | null {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'interpret-likelihood': return {data: interpretLikelihood(draw(likelihoodWeights), draw(colorOffsets), draw(likelihoods))};
            case 'order-likelihood': {
                const weights = draw(orderWeights);
                return {data: orderLikelihood(weights, draw(colorOffsets), shuffledIndices(weights.length))};
            }
            case 'estimate-observed': return {data: estimateObserved(draw(cubeEvents), sampleOutcomes(draw(observedWeights), draw(batchTotals)))};
            case 'estimate-simulated': {
                const event = draw(cubeEvents);
                const digits = uniformCubeDigits(draw(batchTotals));
                return digits ? {data: estimateSimulated(event, digits)} : null;
            }
            case 'model-and-frequencies': {
                const weights = draw(likelihoodWeights);
                const offset = draw(colorOffsets);
                const shifted = random() < 0.5;
                const calibration = sampleOutcomes(weights, 30);
                const validation = comparedSample(validationWeights(weights, shifted), shifted);
                if (!validation) return null;
                const discrepancy = comparedSample(validationWeights(weights, true), true);
                return discrepancy ? {data: modelAndFrequencies(weights, offset, shifted, calibration, validation, draw([120, 240, 600]), discrepancy)} : null;
            }
            case 'construct-uniform-model': return {data: constructUniformModel(draw(uniformSizes), draw(colorOffsets))};
            case 'uniform-event-probability': {
                const size = draw(uniformEventSizes);
                return {data: uniformEventProbability(size, draw(uniformRules(size)))};
            }
            default: throw new GeneratorValidationError(generatorId, 'Choose an assigned-chance task profile.');
        }
    }
}
