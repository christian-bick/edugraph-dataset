import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('preserves the zero-divisor branches exactly when allowed by the starting domain', () => {
    const observed = new Set<string>();
    for (let seed = 1; seed <= 80; seed++) {
        setSeed(seed * 7129);
        const {data} = generator.generate();
        observed.add(data.equation + data.subject);
        expect(data.equation).toContain(data.subject);
        expect(data.branches.every(branch => branch.reason)).toBe(true);

        const product = data.equation.match(/^([A-Za-z]) = ([A-Za-z])([A-Za-z])$/);
        if (product) {
            const [, output, factor, subject] = product;
            expect(subject).toBe(data.subject);
            expect(data.branches[0]).toMatchObject({condition: `${factor} ≠ 0`, result: `${subject} = ${output}/${factor}`});
            if (data.domain.includes('nonzero')) {
                expect(data.branches).toHaveLength(1);
            } else {
                expect(data.branches.map(branch => branch.condition)).toEqual([
                    `${factor} ≠ 0`, `${factor} = 0 and ${output} = 0`, `${factor} = 0 and ${output} ≠ 0`
                ]);
            }
        }
        setSeed(seed * 7129);
        expect(generator.generate().data).toEqual(data);
    }
    expect(observed.size).toBe(7);
});
