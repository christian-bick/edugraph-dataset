import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {binomialMoments, countCombinations, exactBinomialCumulative, exactBinomialDistribution, exactBinomialMass,
    normalCountAdequacy, reduceCountProbability} from '../../../types/binomial-counts.ts';
import {isBinomialCountProblem} from '../../../types/problem-guards/binomial-counts.ts';
import {BinomialCountsGenerator} from './generator.ts';

const generator = new BinomialCountsGenerator();

it.each([
    ['model', []], ['mass', [Area.ProbabilityMassFunction]], ['cumulative', [Area.CumulativeDistributionFunction]],
    ['moments', [Area.ExpectedValue, Area.RandomVariableStandardDeviation]], ['normal', [Area.NormalApproximation]]
] as const)('generates the exact %s focus from the stated areas', (relation, focus) => {
    const labels = [Area.BinomialDistribution, ...focus];
    const sample = generateWithLabels(generator, labels);
    expect(sample?.data.relation).toBe(relation);
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
    const changes = new Set<string>();
    for (let seed = 0; seed < 60; seed++) {
        setSeed(seed * 7129);
        const first = generator.generate({relation});
        setSeed(seed * 7129);
        expect(generator.generate({relation})).toEqual(first);
        const {data} = first;
        expect(isBinomialCountProblem(data)).toBe(true);
        const {model} = data;
        const masses = exactBinomialDistribution(model);
        const [a, b] = model.probability;
        const denominator = BigInt(b) ** BigInt(model.trials);
        expect(masses).toHaveLength(model.trials + 1);
        expect(masses.reduce((sum, term) => sum + term[0], 0n)).toBe(denominator);
        for (const [k, [numerator]] of masses.entries()) {
            expect(numerator).toBeGreaterThan(0n);
            const next = masses[k + 1];
            if (next) expect(numerator * BigInt((model.trials - k) * a)).toBe(next[0] * BigInt((k + 1) * (b - a)));
        }
        if (data.relation === 'mass' || data.relation === 'cumulative') {
            const pointMass = exactBinomialMass(model, data.count);
            const cumulative = exactBinomialCumulative(model, data.count);
            expect(pointMass).toEqual(masses[data.count]);
            expect(cumulative[0]).toBe(pointMass[0] + exactBinomialCumulative(model, data.count - 1)[0]);
        } else if (data.relation === 'moments') {
            const {mean, variance} = binomialMoments(model);
            const weighted = masses.reduce((sum, [numerator], count) => sum + BigInt(count) * numerator, 0n);
            expect(weighted * BigInt(mean[1])).toBe(denominator * BigInt(mean[0]));
            const second = masses.reduce((sum, [numerator], count) => sum + BigInt(count ** 2) * numerator, 0n);
            expect((second * denominator - weighted ** 2n) * BigInt(variance[1])).toBe(denominator ** 2n * BigInt(variance[0]));
        } else if (data.relation === 'normal') {
            expect(normalCountAdequacy(data.model, data.minimumExpected)).toBe(true);
            expect(normalCountAdequacy(data.skewedModel, data.minimumExpected)).toBe(false);
            expect(masses).toEqual([...masses].reverse());
            changes.add(data.skewedModel.probability.join('/'));
        } else if (data.relation === 'model') {
            changes.add(data.comparison.failure);
        }
    }
    if (relation === 'model' || relation === 'normal') expect(changes.size).toBe(relation === 'model' ? 3 : 2);
});

it('checks exact boundary masses and rejects unsupported evidence', () => {
    const model = {trials: 5, probability: [1, 2]} as const;
    expect(exactBinomialMass(model, -1)).toEqual([0n, 32n]);
    expect(exactBinomialCumulative(model, -1)).toEqual([0n, 32n]);
    expect(exactBinomialCumulative(model, 5)).toEqual([32n, 32n]);
    expect(reduceCountProbability(exactBinomialCumulative(model, 2))).toEqual([1n, 2n]);
    expect(countCombinations(-1, 1)).toBe(0n);
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({relation: 'unsupported' as 'mass'})).toThrow(GeneratorValidationError);
    expect(isBinomialCountProblem({kind: 'binomial-counts', model, relation: 'cumulative', count: 6})).toBe(false);
});
