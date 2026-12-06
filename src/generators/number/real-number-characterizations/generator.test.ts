import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {RealNumberCharacterizationsGenerator} from './generator.ts';

it('draws exact contextual evidence for both real-number classifications and nested intervals', () => {
    const generator = new RealNumberCharacterizationsGenerator();
    const intervalKinds = new Set<string>();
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
            intervalKinds.add(data.representation === 'fraction' ? data.division.end.kind : data.representation);
            data.intervals.forEach(({lower,upper,digit}, index) => {
                expect(Number(lower)).toBeLessThanOrEqual(value);
                expect(Number(upper)).toBeGreaterThan(value);
                expect(lower.at(-1)).toBe(String(digit));
                expect(Number(upper) - Number(lower)).toBeCloseTo(10 ** (-index - 1));
            });
            if (data.representation === 'fraction') {
                const {end, remainders} = data.division;
                expect(remainders).toHaveLength(4);
                expect(remainders[0]).toBe(numerator);
                data.intervals.forEach(({digit}, index) =>
                    expect(remainders[index]! * 10).toBe(digit * denominator! + remainders[index + 1]!));
                if (end.kind === 'terminating') {
                    const place = remainders.indexOf(0);
                    expect(place).toBeGreaterThan(0);
                    expect(data.intervals.slice(place - 1).every(({lower}) => Number(lower) === value)).toBe(true);
                } else {
                    expect(remainders).not.toContain(0);
                    expect(remainders[end.fractionalStart]).toBe(end.repeatedRemainder);
                    expect(remainders[end.fractionalStart + end.cycleLength]).toBe(end.repeatedRemainder);
                }
            }
        }
    }
    expect(intervalKinds).toEqual(new Set(['terminating', 'recurring', 'radical']));
});
