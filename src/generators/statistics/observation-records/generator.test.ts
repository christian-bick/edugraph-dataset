import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ObservationRecordsGenerator} from './generator.ts';

it('keeps individual observations in order and includes repeated values across varied studies', () => {
    const generator = new ObservationRecordsGenerator();
    const variables = new Set<string>();
    const sequences = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        variables.add(data.variable);
        sequences.add(data.observations.join(','));
        const counts = [...new Set(data.observations)].map(value => data.observations.filter(item => item === value).length);
        expect(data.kind).toBe('observation-record');
        expect(data.observations).toHaveLength(6);
        expect(counts.sort()).toEqual([1, 1, 2, 2]);
        setSeed(seed);
        expect(generator.generate().data).toEqual(data);
    }
    expect(variables).toEqual(new Set(['Color', 'Bird', 'Topic']));
    expect(sequences.size).toBeGreaterThan(50);
});
