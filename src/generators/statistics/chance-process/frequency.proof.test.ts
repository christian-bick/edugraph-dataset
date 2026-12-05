import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {cubeEvents, estimateObserved, estimateSimulated, modelAndFrequencies, validationWeights} from './frequency-domain.ts';
import {colorOffsets, likelihoodWeights} from './domain.ts';
import {ChanceProcessGeneratorSchema as schema} from './spec.ts';

it('resolves both C.6 estimate sources separately and shares the mathematical bundle for four other tasks', () => {
    const prefixes = ['7.SP.C.6-', '7.SP.C.7b-develop-empirical-model', '7.SP.C.7b-assess-model-agreement', '7.SP.C.7b-explain-model-discrepancy'];
    const view = new Set<string>([...Object.values(Ability), Scope.ObservedDataEvidence, Scope.SimulationEvidence]);
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => prefixes.some(prefix => id.startsWith(prefix)));
    expect(targets).toHaveLength(6);
    const covered = new Map<string, number>();
    for (const {id, labels} of targets) {
        const [field] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(field?.alternatives, id).toHaveLength(1);
        const {config, resolvedLabels} = resolveSchemaChoices(schema, labels, {profile: field!.alternatives[0]!.labels});
        expect(resolvedLabels).toEqual(expect.arrayContaining(labels.filter(label => !view.has(label))));
        expect(resolvedLabels.every(label => !view.has(label))).toBe(true);
        const expected = labels.includes(Area.ParameterEstimation) ? 'estimate-observed'
            : labels.includes(Area.SamplingSimulation) ? 'estimate-simulated' : 'model-and-frequencies';
        expect(config.profile).toBe(expected);
        covered.set(expected, (covered.get(expected) ?? 0) + 1);
    }
    expect(covered).toEqual(new Map([['estimate-observed', 1], ['estimate-simulated', 1], ['model-and-frequencies', 4]]));
});

it('decodes fair cube digits with the exact skip rule and preserves all cumulative event counts', () => {
    const digits = [0, 9, 1, 2, 6, 3, 4, 8, 5, 7, 5, 0, 2, 8, 9];
    const accepted = [0, 1, 2, 3, 4, 5, 5, 0, 2];
    for (const event of cubeEvents) {
        const simulated = estimateSimulated(event, digits);
        const observed = estimateObserved(event, accepted);
        expect(isChanceProcessProblem(simulated)).toBe(true);
        expect(isChanceProcessProblem(observed)).toBe(true);
        expect(simulated.log).toEqual(observed.log);
        expect(simulated.log.outcomeIndices).toEqual(accepted);
        expect(simulated.log.counts).toEqual([2, 1, 2, 1, 1, 2]);
        expect(simulated.log.batches.map(batch => batch.end)).toEqual([3, 6, 9]);
        for (const {end, hits, estimate} of simulated.log.batches) {
            expect(hits).toBe(accepted.slice(0, end).filter(index => event.outcomeIndices.some(hit => hit === index)).length);
            expect(estimate.numerator * end).toBe(estimate.denominator * hits);
        }
        expect(isChanceProcessProblem({...observed, event: simulated.assignment})).toBe(false);
        expect(isChanceProcessProblem({...simulated, simulation: {...simulated.simulation, digits: digits.slice(1)}})).toBe(false);
        expect(isChanceProcessProblem({...simulated, log: {...simulated.log, batches: simulated.log.batches.slice(0, 2)}})).toBe(false);
        expect(isChanceProcessProblem({...simulated, simulation: {...simulated.simulation,
            outcomeIndexByDigit: [0, 1, 2, 3, 4, 5, 0, null, null, null]}})).toBe(false);
    }
});

it('proves every shared model assignment and separate empirical/comparison record against the same outcomes', () => {
    const calibration = [0, 0, 1, 2, 1, 0, 0, 1, 2];
    const discrepancy = [...Array<number>(16).fill(0), ...Array<number>(9).fill(1), ...Array<number>(11).fill(2), ...Array<number>(9).fill(3)];
    for (const weights of likelihoodWeights) {
        for (const offset of colorOffsets) {
            for (const shifted of [false, true]) {
                const expected = shifted ? [16, 11, 9, 9] : weights.map(weight => 2 * weight);
                const validation = expected.flatMap((count, index) => Array<number>(count).fill(index));
                const data = modelAndFrequencies(weights, offset, shifted, calibration, validation, 120, discrepancy);
                expect(isChanceProcessProblem(data)).toBe(true);
                expect(data.prediction.expectedHits).toEqual({numerator: weights[0] * 6, denominator: 1});
                expect(data.calibration.counts).toEqual([4, 3, 2, 0]);
                expect(data.estimatedOutcomeProbabilities).toEqual([{numerator: 4, denominator: 9}, {numerator: 1, denominator: 3},
                    {numerator: 2, denominator: 9}, {numerator: 0, denominator: 1}]);
                expect(data.validation.counts).toEqual(expected);
                expect(data.validationExperiment.outcomes.map(outcome => outcome.probability.numerator * 20 / outcome.probability.denominator))
                    .toEqual(validationWeights(weights, shifted));
                expect(data.discrepancy.validation.batches.at(-1)).toMatchObject({end: 45, hits: 16});
                expect(data.discrepancy.experiment.outcomes.map(outcome => outcome.probability.numerator * 20 / outcome.probability.denominator))
                    .toEqual(validationWeights(weights, true));
                expect(isChanceProcessProblem({...data, prediction: {...data.prediction, trialCount: 121}})).toBe(false);
                expect(isChanceProcessProblem({...data, validationCondition: shifted ? 'same-spinner' : 'shifted-weights'})).toBe(false);
                expect(isChanceProcessProblem({...data, discrepancy: {...data.discrepancy, experiment: data.experiment}})).toBe(false);
            }
        }
    }
});
