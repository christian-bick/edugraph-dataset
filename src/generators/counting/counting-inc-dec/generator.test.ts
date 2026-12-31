import {CountingTenOffsetGenerator} from '../counting-ten-offset/generator.ts';
import {CountingHundredOffsetGenerator} from '../counting-hundred-offset/generator.ts';
import {beforeEach, describe, expect, it} from 'vitest';
import {Scope} from 'edugraph-ts';
import {setSeed} from '../../../lib/random.ts';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {CountingIncDecGenerator} from './generator.ts';

describe('CountingIncDecGenerator', () => {
    let generator: CountingIncDecGenerator;

    beforeEach(() => {
        generator = new CountingIncDecGenerator();
        setSeed(42);
    });

    it('has the counting problem type', () => {
        expect(generator.type).toBe('counting');
    });

    it('throws when required configuration is missing', () => {
        expect(() => generator.generate({})).toThrow();
    });

    it('increments by one without exceeding the range', () => {
        const stub = generator.generate({
            range: createCanonicalNumericRange(10),
            direction: 'inc'
        });

        expect(stub).not.toBeNull();
        expect(stub!.data.incDecType).toBe('inc');
        expect(stub!.data.incDecAnswer).toBe(stub!.data.numObjects + 1);
        expect(stub!.data.incDecAnswer).toBeLessThanOrEqual(10);
        expect(stub!.data.stepSize).toBe(1);
    });

    it('decrements by one without reaching zero', () => {
        const stub = generator.generate({
            range: createCanonicalNumericRange(10),
            direction: 'dec'
        });

        expect(stub).not.toBeNull();
        expect(stub!.data.incDecType).toBe('dec');
        expect(stub!.data.incDecAnswer).toBe(stub!.data.numObjects - 1);
        expect(stub!.data.incDecAnswer).toBeGreaterThanOrEqual(1);
        expect(stub!.data.stepSize).toBe(1);
    });

    it('increments by ten while preserving the ones place', () => {
        const stub = new CountingTenOffsetGenerator().generate({
            range: createCanonicalNumericRange(100),
            direction: 'inc',
            operandProfile: 'two-digit',
            requireZero: false
        });

        expect(stub).not.toBeNull();
        expect(stub!.data.incDecAnswer).toBe(stub!.data.numObjects + 10);
        expect(stub!.data.incDecAnswer).toBeLessThanOrEqual(100);
        expect(stub!.data.startPlaceValue.ones).toBe(stub!.data.resultPlaceValue.ones);
        expect(stub!.data.resultPlaceValue.tens).toBe(stub!.data.startPlaceValue.tens + 1);
    });

    it('decrements by ten while preserving the ones place', () => {
        const stub = new CountingTenOffsetGenerator().generate({
            range: createCanonicalNumericRange(100),
            direction: 'dec',
            operandProfile: 'two-digit',
            requireZero: false
        });

        expect(stub).not.toBeNull();
        expect(stub!.data.incDecAnswer).toBe(stub!.data.numObjects - 10);
        expect(stub!.data.incDecAnswer).toBeGreaterThanOrEqual(10);
        expect(stub!.data.startPlaceValue.ones).toBe(stub!.data.resultPlaceValue.ones);
        expect(stub!.data.resultPlaceValue.tens).toBe(stub!.data.startPlaceValue.tens - 1);
    });

    it('decomposes the start and result into matching base-ten values', () => {
        const stub = new CountingTenOffsetGenerator().generate({
            range: createCanonicalNumericRange(100),
            direction: 'inc',
            operandProfile: 'unrestricted',
            requireZero: false
        });

        expect(stub!.data.numObjects).toBe(
            stub!.data.startPlaceValue.tens * 10 + stub!.data.startPlaceValue.ones
        );
        expect(stub!.data.incDecAnswer).toBe(
            stub!.data.resultPlaceValue.tens * 10 + stub!.data.resultPlaceValue.ones
        );
    });

    it('increments by one hundred while preserving the tens and ones places', () => {
        const stub = new CountingHundredOffsetGenerator().generate({
            range: createCanonicalNumericRange(1000),
            direction: 'inc',
            operandProfile: 'three-digit',
            requireZero: false
        });

        expect(stub).not.toBeNull();
        expect(stub!.data.incDecAnswer).toBe(stub!.data.numObjects + 100);
        expect(stub!.data.stepSize).toBe(100);
        expect(stub!.data.startPlaceValue.hundreds).toBeDefined();
        expect(stub!.data.resultPlaceValue.hundreds).toBe(stub!.data.startPlaceValue.hundreds! + 1);
        expect(stub!.data.resultPlaceValue.tens).toBe(stub!.data.startPlaceValue.tens);
        expect(stub!.data.resultPlaceValue.ones).toBe(stub!.data.startPlaceValue.ones);
    });

    it('uses digit-place decompositions for three-digit values', () => {
        const stub = new CountingTenOffsetGenerator().generate({
            range: createCanonicalNumericRange(1000),
            direction: 'dec',
            operandProfile: 'three-digit',
            requireZero: false
        });

        const start = stub!.data.startPlaceValue;
        const result = stub!.data.resultPlaceValue;
        expect(stub!.data.numObjects).toBe(start.hundreds! * 100 + start.tens * 10 + start.ones);
        expect(stub!.data.incDecAnswer).toBe(result.hundreds! * 100 + result.tens * 10 + result.ones);
    });

    it.each([
        ['inc', Scope.StepsOf10],
        ['dec', Scope.StepsOf10],
        ['inc', Scope.StepsOf100],
        ['dec', Scope.StepsOf100]
    ] as const)('keeps every displayed numeral zero-free for %s with %s', (direction, stepMagnitude) => {
        for (let seed = 0; seed < 25; seed++) {
            setSeed(seed);
            const selected = stepMagnitude === Scope.StepsOf10 ? new CountingTenOffsetGenerator() : new CountingHundredOffsetGenerator();
            const stub = selected.generate({
                range: createCanonicalNumericRange(1000),
                direction,
                operandProfile: 'three-digit',
                requireZero: false
            });

            expect(stub).not.toBeNull();
            expect(String(stub!.data.numObjects)).not.toContain('0');
            expect(String(stub!.data.incDecAnswer)).not.toContain('0');
        }
    });

    it('returns null when the range cannot fit the requested change', () => {
        expect(generator.generate({
            range: {...createCanonicalNumericRange(5), min: 1, max: 1},
            direction: 'inc'
        })).toBeNull();
        expect(new CountingTenOffsetGenerator().generate({
            range: {min: 1, max: 9} as never,
            direction: 'inc',
            operandProfile: 'unrestricted',
            requireZero: false
        })).toBeNull();
    });

    it('bounds the explicit unit adjustment even when the result is hidden', () => {
        for (const direction of ['inc', 'dec'] as const) {
            expect(generator.generate({range: createCanonicalNumericRange(20, 5), direction})).toBeNull();
        }
    });

    it('returns null for an unsupported direction', () => {
        expect(generator.generate({
            range: createCanonicalNumericRange(20),
            direction: Scope.DerivedCount
        } as never)).toBeNull();
    });

    it.each(['inc', 'dec'] as const)('supplies both endpoints and an interior power crossing for %s', direction => {
        const range = createCanonicalNumericRange(1_000_000);
        const crossovers = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const data = generator.generate({range, direction})!.data;
            const step = direction === 'inc' ? 1 : -1;

            expect(data.incDecType).toBe(direction);
            expect(data.stepSize).toBe(1);
            expect(data.incDecAnswer).toBe(data.numObjects + step);
            expect(data.endpointNeighbors).toEqual(direction === 'inc'
                ? [{start: 0, neighbor: 1}, {start: 999_999, neighbor: 1_000_000}]
                : [{start: 1, neighbor: 0}, {start: 1_000_000, neighbor: 999_999}]);

            const values = [data.numObjects, data.incDecAnswer,
                ...data.endpointNeighbors!.flatMap(({start, neighbor}) => [start, neighbor])];
            expect(hasCanonicalRangeWitness(values, range)).toBe(true);
            crossovers.add(Math.max(data.numObjects, data.incDecAnswer));
        }
        expect(crossovers).toEqual(new Set([10, 100, 1000, 10000, 100000]));
    });

    it('rejects a million profile that excludes its zero endpoint', () => {
        expect(generator.generate({range: createCanonicalNumericRange(1_000_000, 5), direction: 'inc'})).toBeNull();
    });
});
