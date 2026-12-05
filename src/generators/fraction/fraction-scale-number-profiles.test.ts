import {Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {scaleNumberLabels} from './fraction-scale-number-profiles.ts';

describe.each(['analogy', 'comparison'] as const)('written %s scaling quantities', contract => {
    it('keeps thirds and sixths distinct even when their factors have the same value', () => {
        expect(scaleNumberLabels({q: 3, a: 2, b: 3}, contract)).toEqual([
            Scope.ImproperFractions, Scope.IntegerNumbers, Scope.NonUnitFractions, Scope.ThirdFractions].sort());
        expect(scaleNumberLabels({q: 3, a: 4, b: 6}, contract)).toEqual([
            Scope.IntegerNumbers, Scope.NonUnitFractions, Scope.SixthFractions].sort());
    });
    it('includes the measured equal part and excludes the unasked exact product and co-operand relations', () => {
        // The factor 2/5 and equal part 3/5 are proper. Only the unused 6/5 product is improper.
        expect(scaleNumberLabels({q: 3, a: 2, b: 5}, contract)).toEqual([Scope.IntegerNumbers, Scope.NonUnitFractions].sort());
        expect(scaleNumberLabels({q: 3, a: 1, b: 2}, contract)).toEqual([
            Scope.HalfFractions, Scope.ImproperFractions, Scope.IntegerNumbers, Scope.UnitFractions].sort());
    });
});
