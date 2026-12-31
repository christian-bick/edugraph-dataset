import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {approximateMeasurementCases} from './domain.ts';
import {ApproximateMeasureStoriesGenerator} from './generator.ts';
import {spec} from './spec.ts';

const generator = new ApproximateMeasureStoriesGenerator();

describe('approximate measurement story domains', () => {
    it.each(['addition', 'subtraction'] as const)('builds coherent estimates and both verdicts for %s', operation => {
        const cases = approximateMeasurementCases[operation];
        const validity = new Set<boolean>();
        for (const {measured: [left, right], rounded: [a, b], estimate, roundingErrorBound, proposed} of cases) {
            expect([left, right, a, b, estimate, proposed].every(value => Number.isSafeInteger(value) && value > 0)).toBe(true);
            expect(a % 10).toBe(0);
            expect(b % 10).toBe(0);
            expect(Math.abs(a - left)).toBeLessThan(5);
            expect(Math.abs(b - right)).toBeLessThan(5);
            expect(estimate).toBe(operation === 'addition' ? a + b : a - b);
            expect(Math.abs((operation === 'addition' ? left + right : left - right) - estimate)).toBeLessThanOrEqual(roundingErrorBound);
            validity.add(Math.abs(proposed - estimate) <= roundingErrorBound);
        }
        expect(validity).toEqual(new Set([true, false]));
    });

    it.each([[Scope.MeterScale, 'metre'], [Scope.KilogramScale, 'kilogram'], [Scope.MinuteIntervals, 'minute']] as const)
        ('resolves and replays both operations for %s', (unitLabel, unit) => {
            for (const [label, operation] of [[Area.Addition, 'addition'], [Area.Subtraction, 'subtraction']] as const) {
                setSeed(`${unit}:${operation}`);
                const draw = generateWithLabels(generator, [label, unitLabel])!;
                expect(draw.data).toMatchObject({kind: 'approximate-measurement-story', operation, unit});
                expect([...spec.generalLabels, ...draw.labels]).toEqual(expect.arrayContaining([
                    label, unitLabel, Area.NumericApproximation, Scope.ProvidedMeasurement, Scope.IntegerNumbers
                ]));
                setSeed(`${unit}:${operation}`);
                expect(generator.generate({unit, operation}).data).toEqual(draw.data);
            }
        });

    it('rejects measures and operations outside the authored domain', () => {
        expect(() => generator.generate({unit: 'litre', operation: 'addition'} as never)).toThrow('Expected a total or difference');
        expect(() => generator.generate({unit: 'metre', operation: 'division'} as never)).toThrow('Expected a total or difference');
        expect(() => generator.generate({})).toThrow();
    });
});
