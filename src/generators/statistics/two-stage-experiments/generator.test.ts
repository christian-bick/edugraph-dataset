import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isTwoStageExperimentProblem} from '../../../types/problem-guards/two-stage-experiments.ts';
import {type ChanceStage, countPaths, jointCount, modelPaths, pathProbabilityRecords, restrictPaths,
    simplifyProbability} from '../../../types/two-stage-experiments.ts';
import {TwoStageExperimentsGenerator} from './generator.ts';

const generator = new TwoStageExperimentsGenerator();

it.each([
    [[Area.ProbabilityEvent, Area.MultiplicationProbabilityRule, Area.AdditionProbabilityRule, Scope.FixedLengthJointTrial], 'joint'],
    [[Area.ProbabilityEvent, Area.FrequencyDistribution, Area.RelativeFrequency, Scope.FixedLengthJointTrial], 'joint'],
    [[Area.ConditionalProbability], 'conditioning'],
    [[Area.ConditionalProbability, Area.TotalProbabilityTheorem, Area.BayesTheorem, Scope.FixedLengthJointTrial], 'reverse']
] as const)('builds one exact joint model with the selected %s claims', (labels, kind) => {
    const sample = generateWithLabels(generator, [...labels]);
    expect(sample?.data.query.kind).toBe(kind);
    expect(new Set(sample?.labels)).toEqual(new Set<string>(labels));
    const contexts = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const first = generator.generate({relation: kind});
        setSeed(seed);
        expect(generator.generate({relation: kind})).toEqual(first);
        const {data} = first;
        expect(isTwoStageExperimentProblem(data)).toBe(true);
        contexts.add(data.context);
        const total = data.counts.flat().reduce((sum, count) => sum + count, 0);
        expect(countPaths(data.counts, modelPaths)).toBe(total);
        for (const stage of [0, 1] as const) {
            for (const path of modelPaths) {
                const exact = pathProbabilityRecords(data.counts, stage, path);
                expect(exact.prior[0] * exact.branch[0] * exact.joint[1]).toBe(exact.prior[1] * exact.branch[1] * exact.joint[0]);
                const matching = restrictPaths({stage, outcome: path[stage]});
                expect(matching.reduce((sum, cell) => sum + jointCount(data.counts, cell), 0)).toBe(exact.branch[1]);
                expect(exact.joint).toEqual([jointCount(data.counts, path), total]);
            }
        }
        const {query} = data;
        if (query.kind === 'joint') {
            expect(new Set(query.paths.map(path => path[0])).size).toBe(2);
            expect(new Set(query.paths.map(path => path[1])).size).toBe(2);
        } else {
            const given: ChanceStage = query.kind === 'reverse' ? 1 : query.given;
            const denominator = countPaths(data.counts, restrictPaths({stage: given, outcome: query.path[given]}));
            const success = jointCount(data.counts, query.path);
            const [numerator, reducedDenominator] = simplifyProbability(success, denominator);
            expect(numerator * denominator).toBe(success * reducedDenominator);
            if (query.kind === 'reverse') {
                const firstGroup = countPaths(data.counts, restrictPaths({stage: 0, outcome: query.path[0]}));
                expect(success * total).not.toBe(firstGroup * denominator);
            }
        }
    }
    expect(contexts.size).toBe(3);
});

it('rejects malformed, zero, duplicate and unsupported event evidence', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({relation: 'other' as 'reverse'})).toThrow(GeneratorValidationError);
    const data = {kind: 'two-stage-experiments', context: 'inspections', counts: [[10, 2], [6, 9], [3, 12]],
        query: {kind: 'joint', paths: [[0, 0], [2, 1]]}} as const;
    expect(isTwoStageExperimentProblem(data)).toBe(true);
    for (const invalid of [null, {...data, context: 'missing'}, {...data, counts: [[2, 0], [5, 6], [1, 2]]},
        {...data, query: {kind: 'joint', paths: [[0, 0], [0, 0]]}}, {...data, query: {kind: 'other', path: [0, 0]}},
        {...data, query: {kind: 'conditioning', path: [1, 1], given: 3}},
        {...data, query: {kind: 'reverse', path: [1, 1]}, counts: [[2, 2], [2, 2], [2, 2]]}]) {
        expect(isTwoStageExperimentProblem(invalid)).toBe(false);
    }
});
