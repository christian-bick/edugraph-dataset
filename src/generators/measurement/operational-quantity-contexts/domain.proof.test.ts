import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {transitProfiles} from './domain.ts';

it('checks all 294 transit observations against their own arithmetic, without incidental counts or times', () => {
    const inputs = new Set<string>();
    for (const {rows, labels} of transitProfiles) {
        const range = resolveCanonicalRangeFromLabels(labels)!;
        for (const row of rows) {
            inputs.add(JSON.stringify(row));
            const boarding = 'frontDoorEntries' in row;
            const seats = 'occupiedSeats' in row;
            const values = boarding ? [row.frontDoorEntries, row.rearDoorEntries, row.passengerEntries]
                : seats ? [row.occupiedSeats, row.usableSeats, row.numerator / row.denominator, 1]
                    : [row.zoneLengthMetres, row.zoneWidthMetres, row.areaSquareMetres, row.standingInZone, row.passengersPerSquareMetre];
            expect(hasCanonicalRangeWitness(values, range)).toBe(true);
            expect(labels.includes(Area.Division)).toBe(!boarding);
            expect(labels.includes(Area.Addition)).toBe(boarding);
            expect(labels.includes(Area.Multiplication)).toBe(!boarding && !seats);
            if (seats) {
                expect(labels).toContain(row.numerator === 1 ? Scope.UnitFractions : Scope.NonUnitFractions);
                expect(labels).toContain(row.occupiedSeats < 10 ? Scope.SingleDigitDividend : Scope.TwoDigitDividend);
                expect(labels).toContain(Scope.TwoDigitDivisor);
            } else if (!boarding) {
                expect(labels).toContain(Scope.TwoDigitDividend);
                expect(labels).toContain(row.areaSquareMetres < 10 ? Scope.SingleDigitDivisor : Scope.TwoDigitDivisor);
                expect(labels).toContain(Scope.SingleDigitSmallestOperand);
                expect(labels).toContain(Scope.SingleDigitLargestOperand);
                expect(labels).toContain(Scope.TwoDigitLargestOperand);
                expect(labels.includes(Scope.TwoDigitSmallestOperand)).toBe(row.areaSquareMetres >= 10);
            }
            if (boarding || seats) {
                const [a, b] = values;
                expect(labels).toContain(Math.min(a!, b!) < 10 ? Scope.SingleDigitSmallestOperand : Scope.TwoDigitSmallestOperand);
                expect(labels).toContain(Math.max(a!, b!) < 10 ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand);
            }
        }
    }
    expect(inputs.size).toBe(294);
});
