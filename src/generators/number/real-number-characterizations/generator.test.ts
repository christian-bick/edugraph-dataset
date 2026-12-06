import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {RealNumberCharacterizationsGenerator} from './generator.ts';

it('draws exact contextual evidence for both real-number classifications and nested intervals', () => {
    const generator = new RealNumberCharacterizationsGenerator();
    for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        const nonperiodic = generator.generate({domain: 'nonperiodic'}).data;
        expect(nonperiodic.kind).toBe('nonperiodic-decimal');
        if (nonperiodic.kind === 'nonperiodic-decimal') {
            expect(nonperiodic.displayedDigits.split('1').slice(1, -1).map(block => block.length))
                .toEqual([0, 1, 2, 3].map(index => index + nonperiodic.firstRunLength));
        }
        expect(generator.generate({domain: 'root'}).data).toMatchObject({kind: 'root-rationality', radicand: 2});
        const data = generator.generate({domain: 'intervals'}).data;
        expect(data.kind).toBe('real-decimal-intervals');
        if (data.kind === 'real-decimal-intervals') {
            const [numerator, denominator] = data.value.split('/').map(Number);
            const value = data.representation === 'radical' ? Math.sqrt(Number(data.value.slice(1))) : numerator! / denominator!;
            data.intervals.forEach(({lower,upper,digit}, index) => {
                expect(Number(lower)).toBeLessThanOrEqual(value);
                expect(Number(upper)).toBeGreaterThan(value);
                expect(lower.at(-1)).toBe(String(digit));
                expect(Number(upper) - Number(lower)).toBeCloseTo(10 ** (-index - 1));
            });
        }
    }
});
