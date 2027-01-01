import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isNumericalDataProblem} from '../../../types/problem-guards/numerical-data.ts';
import {NumericalDataGenerator} from './generator.ts';
import {NumericalDataGeneratorSchema} from './spec.ts';

it('derives the observed variance with denominator n and rejects an incorrect squared-deviation witness', () => {
    const relations = NumericalDataGeneratorSchema.relations[1]([Area.DataVariance, Area.DataStandardDeviation]);
    const generator = new NumericalDataGenerator();
    for (let seed = 0; seed < 35; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({relations});
        expect(isNumericalDataProblem(data)).toBe(true);
        const proof = data.relations[0];
        if (proof.kind !== 'quadratic-spread') throw Error('Expected the observed quadratic spread.');
        const values = data.records.map(({value}) => value.numerator / value.denominator);
        const mean = values.reduce((total, value) => total + value, 0) / values.length;
        const variance = values.reduce((total, value) => total + (value - mean) ** 2, 0) / values.length;
        expect(proof.quotient.result.numerator / proof.quotient.result.denominator).toBeCloseTo(variance, 10);
        expect(isNumericalDataProblem({...data, relations: [{...proof, squareSum: {numerator: -1, denominator: 1}}]})).toBe(false);
    }
});
