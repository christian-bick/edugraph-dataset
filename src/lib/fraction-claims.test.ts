import {Scope} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {labelLensRegistry} from './label-lenses.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from './fraction-claims.ts';

const fraction = (numerator: number, denominator: number): RequiredNumberQuantity => ({form: 'fraction', numerator, denominator});
const sorted = (...labels: string[]) => labels.sort();

describe('required number quantity contracts', () => {
    it('preserves written fractions instead of silently reducing their numerator or denominator', () => {
        expect(requiredNumberLabels([fraction(2, 6)])).toEqual(sorted(Scope.NonUnitFractions, Scope.SixthFractions));
        expect(requiredNumberLabels([fraction(1, 3)])).toEqual(sorted(Scope.UnitFractions, Scope.ThirdFractions));
        expect(requiredNumberLabels([fraction(0, 7)])).toEqual(sorted(Scope.IntegerNumbers, Scope.ProperFractions));
        expect(requiredNumberLabels([fraction(1, 1)])).toEqual(sorted(Scope.IntegerNumbers, Scope.ImproperFractions));
        expect(requiredNumberLabels([fraction(4, 4)])).toEqual(sorted(Scope.IntegerNumbers, Scope.ImproperFractions, Scope.QuarterFractions));
        expect(requiredNumberLabels([fraction(7, 5)])).toEqual([Scope.ImproperFractions]);
    });
    it('uses the pinned absolute magnitude definition and positive-only numerator refinements', () => {
        expect(requiredNumberLabels([fraction(-1, 7), fraction(-2, 7)])).toEqual([Scope.ProperFractions]);
        expect(requiredNumberLabels([fraction(-7, 7)])).toEqual(sorted(Scope.IntegerNumbers, Scope.ImproperFractions));
    });
    it('does not turn a mixed number into an unshown improper fraction or separate whole/part quantities', () => {
        expect(requiredNumberLabels([{form: 'mixed', whole: 2, numerator: 1, denominator: 4}]))
            .toEqual(sorted(Scope.MixedNumbers, Scope.QuarterFractions));
        expect(requiredNumberLabels([{form: 'mixed', whole: -2, numerator: 3, denominator: 8}, {form: 'integer', value: 3}]))
            .toEqual(sorted(Scope.MixedNumbers, Scope.EighthFractions, Scope.IntegerNumbers));
    });
    it('uses displayed decimal precision across the complete context, retaining integral values', () => {
        expect(requiredNumberLabels([{form: 'decimal', scaledInteger: 100, decimalPlaces: 2}]))
            .toEqual(sorted(Scope.HundredthDecimals, Scope.IntegerNumbers));
        expect(requiredNumberLabels([{form: 'decimal', scaledInteger: 1, decimalPlaces: 1},
            {form: 'decimal', scaledInteger: 25, decimalPlaces: 2}])).toEqual([Scope.HundredthDecimals]);
        expect(requiredNumberLabels([{form: 'decimal', scaledInteger: 1, decimalPlaces: 3}])).toEqual([Scope.ThousandthDecimals]);
        expect(requiredNumberLabels([{form: 'decimal', scaledInteger: 1, decimalPlaces: 4}])).toEqual([Scope.DecimalNumbers]);
        expect(requiredNumberLabels([{form: 'decimal', scaledInteger: 1, decimalPlaces: 1}])).toEqual([Scope.TenthDecimals]);
    });
    it('classifies relationships only in explicitly assessed fractional operand groups', () => {
        const a = fraction(2, 5), b = fraction(2, 7), c = fraction(3, 5);
        expect(requiredNumberLabels([a, b])).toEqual([Scope.NonUnitFractions]);
        expect(requiredNumberLabels([a, b], [[a, b]]))
            .toEqual(sorted(Scope.CommonNumerator, Scope.NonUnitFractions, Scope.UnlikeDenominators));
        expect(requiredNumberLabels([a, c], [[a, c]]))
            .toEqual(sorted(Scope.CommonDenominator, Scope.NonUnitFractions));
        const mixed: RequiredNumberQuantity = {form: 'mixed', whole: 1, numerator: 1, denominator: 2};
        expect(requiredNumberLabels([mixed, fraction(3, 4)], [[mixed, fraction(3, 4)]]))
            .toEqual(sorted(Scope.MixedNumbers, Scope.HalfFractions, Scope.NonUnitFractions, Scope.QuarterFractions, Scope.UnlikeDenominators));
        expect(requiredNumberLabels([a, {form: 'integer', value: 3}], [[a, {form: 'integer', value: 3}]]))
            .toEqual(sorted(Scope.IntegerNumbers, Scope.NonUnitFractions));
        expect(() => requiredNumberLabels([a], [[a, {form: 'integer', value: 3}]]))
            .toThrow('explicitly present');
        expect(requiredNumberLabels([a, fraction(3, 7)], [[a, fraction(3, 7)]]))
            .toEqual(sorted(Scope.NonUnitFractions, Scope.UnlikeDenominators));
    });
    it('accounts for every pinned number-kind member while broader domain claims remain owner-authored', () => {
        const handled = [Scope.CommonDenominator, Scope.CommonNumerator, Scope.DecimalNumbers, Scope.EighthFractions,
            Scope.HalfFractions, Scope.HundredthDecimals, Scope.ImproperFractions, Scope.IntegerNumbers,
            Scope.MixedNumbers, Scope.NonUnitFractions, Scope.ProperFractions, Scope.QuarterFractions, Scope.SixthFractions,
            Scope.TenthDecimals, Scope.TenthFractions, Scope.ThirdFractions, Scope.ThousandthDecimals,
            Scope.UnitFractions, Scope.UnlikeDenominators];
        const ownerDomainOrAncestor = [Scope.NumericSpace, Scope.RealNumbers, Scope.RationalNumbers, Scope.FractionNumbers, Scope.RelatedFractions];
        const outsideDomain = [Scope.ComplexNumbers, Scope.IrrationalNumbers];
        expect([...handled, ...ownerDomainOrAncestor, ...outsideDomain].sort()).toEqual(labelLensRegistry.snapshot.lenses
            .find(lens => lens.id === 'numberKind')!.members);
        expect([...handled, ...ownerDomainOrAncestor, ...outsideDomain]).not.toContain(Scope.EvenNumbers);
        expect([...handled, ...ownerDomainOrAncestor, ...outsideDomain]).not.toContain(Scope.OddNumbers);
    });
    it('requires explicit valid notation records rather than guessing from arbitrary data', () => {
        expect(requiredNumberLabels([])).toEqual([]);
        expect(requiredNumberLabels([{form: 'integer', value: 3}])).toEqual([Scope.IntegerNumbers]);
        for (const invalid of [null, {form: 'unknown'}, {form: 'integer', value: 1.5},
            {form: 'fraction', numerator: 1, denominator: 0}, {form: 'fraction', numerator: 1.5, denominator: 2},
            {form: 'mixed', whole: 0, numerator: 1, denominator: 2}, {form: 'mixed', whole: 1, numerator: 2, denominator: 2},
            {form: 'decimal', scaledInteger: 1.5, decimalPlaces: 2}, {form: 'decimal', scaledInteger: 1, decimalPlaces: 0},
            {form: 'decimal', scaledInteger: 1, decimalPlaces: 16}]) {
            expect(() => requiredNumberLabels([invalid as RequiredNumberQuantity])).toThrow();
        }
        expect(() => requiredNumberLabels([], [[fraction(1, -2)]])).toThrow();
    });
});
