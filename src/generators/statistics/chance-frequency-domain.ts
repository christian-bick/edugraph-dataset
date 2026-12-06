import {random} from '../../lib/random.ts';
import {uniformCubeDigitMap} from '../../types/problem-guards/chance-process.ts';
import type {ChanceEventSelection, ChanceFrequencyLog, ChanceModelFrequencyProblem, ChanceNumberCube,
    ObservedChanceFrequencyEstimateProblem, SimulatedChanceFrequencyEstimateProblem} from '../../types/problems.ts';
import {makeSignedRational} from '../number/signed-rational-helpers.ts';
import {event, spinner, type Weights} from './chance-process-domain.ts';

const cube: ChanceNumberCube = {kind: 'number-cube', outcomes: [1, 2, 3, 4, 5, 6]};
export const cubeEvents = [
    {id: 'three-or-six', label: 'Roll a 3 or 6', outcomeIndices: [2, 5]},
    {id: 'even', label: 'Roll an even number', outcomeIndices: [1, 3, 5]},
    {id: 'one-or-two', label: 'Roll a 1 or 2', outcomeIndices: [0, 1]}
] as const satisfies readonly ChanceEventSelection[];

export function sampleOutcomes(weights: readonly number[], count: number): number[] {
    let total = 0;
    const cumulative = weights.map(weight => (total += weight));
    return Array.from({length: count}, () => {
        const ticket = Math.floor(random() * total);
        return cumulative.findIndex(end => ticket < end);
    });
}

export function frequencyLog(outcomeCount: number, event: ChanceEventSelection, outcomeIndices: readonly number[]): ChanceFrequencyLog {
    const counts = Array<number>(outcomeCount).fill(0);
    const total = outcomeIndices.length;
    const ends = [Math.floor(total / 3), Math.floor(2 * total / 3), total];
    let start = 0, hits = 0;
    const batches = ends.map(end => {
        for (const index of outcomeIndices.slice(start, end)) {
            counts[index] = counts[index]! + 1;
            if (event.outcomeIndices.includes(index)) hits++;
        }
        start = end;
        return {end, hits, estimate: makeSignedRational(hits, end)};
    });
    return {outcomeIndices, counts, batches};
}

export function estimateObserved(event: ChanceEventSelection, outcomeIndices: readonly number[]):
    ObservedChanceFrequencyEstimateProblem {
    return {kind: 'chance-process', profile: 'estimate-observed', experiment: cube, event,
        log: frequencyLog(cube.outcomes.length, event, outcomeIndices)};
}

export function estimateSimulated(event: ChanceEventSelection, digits: readonly number[]):
    SimulatedChanceFrequencyEstimateProblem {
    const outcomeIndices = digits.flatMap(digit => {
        const index = uniformCubeDigitMap[digit];
        return index === undefined || index === null ? [] : [index];
    });
    const assignment = {...event, probability: makeSignedRational(event.outcomeIndices.length, cube.outcomes.length)};
    return {kind: 'chance-process', profile: 'estimate-simulated', experiment: cube, assignment,
        simulation: {digits, outcomeIndexByDigit: uniformCubeDigitMap}, log: frequencyLog(cube.outcomes.length, event, outcomeIndices)};
}

export function validationWeights(weights: Weights, shifted: boolean): Weights {
    const [first, second, third, fourth] = weights;
    return shifted ? [fourth, second, third, first] : weights;
}

export function modelAndFrequencies(weights: Weights, offset: number, shifted: boolean, source: readonly number[],
    independent: readonly number[], trialCount: number, discrepancySource: readonly number[]): ChanceModelFrequencyProblem {
    const experiment = spinner(weights, offset);
    const assignment = event(experiment, weights, 'event', [0]);
    const calibration = frequencyLog(experiment.outcomes.length, assignment, source);
    const estimatedOutcomeProbabilities = calibration.counts.map(count => makeSignedRational(count, source.length));
    const validation = frequencyLog(experiment.outcomes.length, assignment, independent);
    const validationExperiment = spinner(validationWeights(weights, shifted), offset);
    const expectedHits = makeSignedRational(trialCount * assignment.probability.numerator, assignment.probability.denominator);
    return {kind: 'chance-process', profile: 'model-and-frequencies', experiment, assignment, calibration,
        estimatedOutcomeProbabilities, validation, validationExperiment, validationCondition: shifted ? 'shifted-weights' : 'same-spinner',
        discrepancy: {validation: frequencyLog(experiment.outcomes.length, assignment, discrepancySource),
            experiment: spinner(validationWeights(weights, true), offset)},
        prediction: {trialCount, expectedHits}};
}
