import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {measurementFractionAreas, measurementFractionMass, measurementFractionProfiles,
    measurementFractionRowsFor} from './fraction-profiles.ts';

it('preserves the original weighted paths for all reduced eighth-based operations', () => {
    const expected = new Map([
        ['addition', ['1/8+1/4=3/8', '1/8+3/4=7/8', '3/8+1/4=5/8', '5/8+1/4=7/8']],
        ['subtraction', ['3/8-1/4=1/8', '7/8-3/4=1/8', '5/8-1/4=3/8', '7/8-1/4=5/8']],
        ['multiplication', ['2*1/4=1/2', '3*1/4=3/4', '3*1/8=3/8']],
        ['division', ['1/4/2=1/8', '1/2/2=1/4', '3/8/3=1/8', '3/4/3=1/4']]
    ]);
    const fraction = (value: {numerator: number; denominator: number}) => `${value.numerator}/${value.denominator}`;
    for (const [, operation] of measurementFractionAreas) {
        const options = measurementFractionProfiles.map(profile => ({mass: measurementFractionMass(profile),
            labels: profile.labels, rows: measurementFractionRowsFor(operation, profile)})).filter(option => option.rows.length);
        const total = options.reduce((sum, option) => sum + option.mass, 0), observed: string[] = [];
        for (const {mass, labels, rows} of options) {
            expect(mass / total / rows.length).toBeCloseTo(1 / expected.get(operation)!.length, 14);
            for (const row of rows) {
                const answer = fraction(row.answer);
                const expression = 'first' in row ? `${fraction(row.first)}${row.operation === 'addition' ? '+' : '-'}${fraction(row.second)}`
                    : row.operation === 'division' ? `${fraction(row.total)}/${row.groupCount}`
                        : `${row.groupCount}*${fraction(row.measured)}`;
                observed.push(`${expression}=${answer}`);
                if (expression === '1/8+1/4') expect(new Set(labels)).toEqual(new Set([
                    Scope.EighthFractions, Scope.QuarterFractions, Scope.UnitFractions, Scope.NonUnitFractions,
                    Scope.ProperFractions, Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.CommonNumerator
                ]));
            }
        }
        expect(observed.sort()).toEqual(expected.get(operation)!.sort());
    }
});
