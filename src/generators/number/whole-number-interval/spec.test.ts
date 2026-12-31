import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {extractSchemaLabels, generateWithLabels} from '../../../lib/utils.ts';
import {WholeNumberIntervalGenerator} from './generator.ts';
import {spec, wholeNumberIntervalRange} from './spec.ts';

describe('whole-number-interval capabilities', () => {
    it('declares the mathematical claims for positioning whole numbers through one million', () => {
        const generator = new WholeNumberIntervalGenerator();
        expect(spec.generalLabels).toEqual([
            Area.NumerationWithIntegers, Scope.IntegerNumbers, Scope.Base10,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
        ]);
        expect(extractSchemaLabels(generator.schema)).toEqual([Scope.NumbersSmaller1000000]);
        const draw = generateWithLabels(generator, [...spec.generalLabels!, Scope.NumbersSmaller1000000]);
        expect(draw?.labels).toEqual([Scope.NumbersSmaller1000000]);
        const ticks = draw!.data.intervals.flatMap(interval => interval.ticks);
        expect(ticks.every(tick => Number.isSafeInteger(tick) && tick > 0)).toBe(true);
        expect(hasCanonicalRangeWitness(ticks, wholeNumberIntervalRange)).toBe(true);
    });
});
