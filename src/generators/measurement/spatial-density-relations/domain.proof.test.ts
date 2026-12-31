import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {densityProfiles} from './domain.ts';

it('covers every original draw, with exact widths for both assessed integer steps', () => {
    let integerRates = 0, fiveDigits = 0, projected = 0;
    const largest = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand,
        Scope.FourDigitLargestOperand, Scope.MultipleDigitLargestOperand];
    const dividend = [Scope.SingleDigitDividend, Scope.TwoDigitDividend, Scope.ThreeDigitDividend,
        Scope.FourDigitDividend, Scope.MultipleDigitDividend];
    for (const {labels, rows} of densityProfiles) {
        const range = resolveCanonicalRangeFromLabels(labels)!;
        const final = finalizeAnnotationLabels(labels);
        for (const {measuredExtent: e, measuredAmount: a, requestedExtent: x, expectedAmount: y} of rows) {
            const rate = a / e;
            if (Number.isInteger(rate)) integerRates++;
            expect(hasCanonicalRangeWitness([e, a, x, y, rate], range)).toBe(true);
            expect(labels).toContain(dividend[String(a).length - 1]);
            expect(labels).toContain(e < 10 ? Scope.SingleDigitDivisor : Scope.TwoDigitDivisor);
            const pairs = [[a, e], ...(Number.isInteger(rate) ? [[rate, x]] : [])];
            const expected = pairs.flatMap(pair => [
                Math.min(...pair) < 10 ? Scope.SingleDigitSmallestOperand : Scope.TwoDigitSmallestOperand,
                largest[String(Math.max(...pair)).length - 1]
            ]);
            expect(labels.filter(label => label.endsWith('Operand')).sort()).toEqual([...new Set(expected)].sort());
            if (a >= 10000) {
                fiveDigits++;
                if (!final.includes(Scope.MultipleDigitLargestOperand)) projected++;
            }
        }
    }
    expect([integerRates, fiveDigits, projected]).toEqual([2480, 20, 12]);
    expect(densityProfiles.reduce((sum, group) => sum + group.rows.length, 0)).toBe(6300);
});
