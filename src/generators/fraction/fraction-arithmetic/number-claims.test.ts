import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {fractionArithmeticCases, createUnlikeFractionOperationProblem} from './cases.ts';
import {fractionArithmeticNumberLabels} from './number-claims.ts';
import {fractionArithmeticProfiles} from './spec.ts';

it('keeps thirds on both operands and the whole expressed as 3/3', () => {
    const example = fractionArithmeticCases('fraction-operation', 'addition', createCanonicalNumericRange(5))
        .find(({data}) => data.task === 'fraction-operation' && data.first.numerator === 1
            && data.second.numerator === 2 && data.denominator === 3)!;
    expect(new Set(fractionArithmeticNumberLabels(example.data))).toEqual(new Set([
        Scope.ThirdFractions, Scope.UnitFractions, Scope.NonUnitFractions, Scope.ImproperFractions,
        Scope.IntegerNumbers
    ]));
});

it('claims unlike denominators only for original operands and retains the common-part work as written', () => {
    const problem = createUnlikeFractionOperationProblem('addition', {numerator: 1, denominator: 2},
        {numerator: 1, denominator: 3}, 6)!;
    expect(new Set(fractionArithmeticNumberLabels(problem))).toEqual(new Set([
        Scope.HalfFractions, Scope.ThirdFractions, Scope.SixthFractions,
        Scope.UnitFractions, Scope.NonUnitFractions, Scope.CommonNumerator, Scope.UnlikeDenominators
    ]));
});

it('keeps every native arithmetic path in its selected number partition', () => {
    for (const profile of fractionArithmeticProfiles) {
        expect(profile.value.candidates.reduce((mass, candidate) => mass + candidate.weight, 0)).toBeCloseTo(profile.mass, 13);
        for (const {data} of profile.value.candidates) {
            expect(profile.labels).toEqual(expect.arrayContaining(fractionArithmeticNumberLabels(data)));
        }
    }
});
