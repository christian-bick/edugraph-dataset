import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isNestedIntervalCompletenessProblem} from '../../../types/problem-guards/nested-interval-completeness.ts';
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

it('generates exactly nested closed intervals with a sharp diagonal bracket at each scale', () => {
    const generator = new RealNumberCharacterizationsGenerator();
    const counts = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({domain: 'nested-completeness'});
        if (data.kind !== 'real-nested-intervals') throw new Error('Expected the diagonal witness.');
        expect(isNestedIntervalCompletenessProblem(data)).toBe(true);
        expect(data.radicand).toBe(2 * data.sideLength ** 2);
        expect(data.intervals.slice(0, 4)).toEqual([
            {lower: 1, upper: 2, denominator: 1, places: 0},
            {lower: 14, upper: 15, denominator: 10, places: 1},
            {lower: 141, upper: 142, denominator: 100, places: 2},
            {lower: 1414, upper: 1415, denominator: 1000, places: 3}
        ]);
        data.intervals.forEach(({lower, upper, denominator}, index) => {
            expect(upper - lower).toBe(1);
            expect(lower ** 2).toBeLessThan(2 * denominator ** 2);
            expect(upper ** 2).toBeGreaterThan(2 * denominator ** 2);
            const previous = data.intervals[index - 1];
            if (previous) {
                expect(denominator).toBe(10 * previous.denominator);
                expect(lower).toBeGreaterThanOrEqual(10 * previous.lower);
                expect(upper).toBeLessThanOrEqual(10 * previous.upper);
            }
        });
        counts.add(data.intervals.length);
        setSeed(seed);
        expect(generator.generate({domain: 'nested-completeness'})).toEqual({data});
    }
    expect(counts).toEqual(new Set([4, 5, 6]));
});

it('rejects forged diagonal and interval evidence at the render boundary', () => {
    const {data} = new RealNumberCharacterizationsGenerator().generate({domain: 'nested-completeness'});
    if (data.kind !== 'real-nested-intervals') throw new Error('Expected the diagonal witness.');
    const [first, second, ...rest] = data.intervals;
    expect(isNestedIntervalCompletenessProblem({...data, radicand: 3})).toBe(false);
    expect(isNestedIntervalCompletenessProblem({...data, sideLength: 2})).toBe(false);
    expect(isNestedIntervalCompletenessProblem({...data, intervals: [first, , ...rest]})).toBe(false);
    expect(isNestedIntervalCompletenessProblem({...data, intervals: [first, {...second, upper: 16}, ...rest]})).toBe(false);
    expect(isNestedIntervalCompletenessProblem({...data, intervals: [first, {...second, lower: 15, upper: 16}, ...rest]})).toBe(false);
    expect(isNestedIntervalCompletenessProblem({...data, intervals: [first, {...second, denominator: 9}, ...rest]})).toBe(false);
    expect(isNestedIntervalCompletenessProblem({...data, intervals: [first, second]})).toBe(false);
});

it('rejects missing and unsupported domains', () => {
    const generator = new RealNumberCharacterizationsGenerator();
    expect(() => generator.generate({})).toThrow('domain');
    expect(() => generator.generate({domain: 'unsupported' as never})).toThrow('supported real-number domain');
});
