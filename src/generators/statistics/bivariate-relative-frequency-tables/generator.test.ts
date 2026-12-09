import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {BivariateCategoricalDataGenerator} from '../bivariate-categorical-data/generator.ts';
import {BivariateRelativeFrequencyTablesGenerator} from './generator.ts';

it('reuses the established exact paired count data', () => {
    const original = new BivariateCategoricalDataGenerator();
    const generator = new BivariateRelativeFrequencyTablesGenerator();
    for (let seed = 0; seed <= 25; seed++) {
        const input = seed * 6131;
        setSeed(input);
        const wanted = original.generate({measure: 'counts'});
        setSeed(input);
        expect(generator.generate().data.table).toEqual(wanted.data);
    }
});
