import {Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange} from '../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../lib/fraction-claims.ts';
import type {FractionProductFractionOperand, FractionProductMixedOperand, FractionProductValue} from '../../types/problems.ts';
import {buildFractionProduct, buildFractionProductRelation, fractionProductDomain, fractionProductProfiles,
    fractionProductUpperBounds} from './fraction-product-domain.ts';
import {productNumberProfiles} from './fraction-product-number-profiles.ts';

const value = ({numerator, denominator}: FractionProductValue): RequiredNumberQuantity => denominator === 1
    ? {form: 'integer', value: numerator} : {form: 'fraction', numerator, denominator};
const original = (operand: FractionProductFractionOperand | FractionProductMixedOperand): RequiredNumberQuantity =>
    operand.form === 'fraction' ? value(operand)
        : {form: 'mixed', whole: operand.whole, numerator: operand.fractionNumerator, denominator: operand.denominator};

const numberClaims = new Set<string>([Scope.IntegerNumbers, Scope.MixedNumbers, Scope.ImproperFractions,
    Scope.NonUnitFractions, Scope.UnitFractions, Scope.CommonNumerator, Scope.CommonDenominator,
    Scope.UnlikeDenominators, Scope.HalfFractions, Scope.ThirdFractions, Scope.QuarterFractions,
    Scope.SixthFractions, Scope.EighthFractions, Scope.TenthFractions]);

describe.each(['derivation', 'relation'] as const)('complete %s product number profiles', contract => {
    it.each(fractionProductProfiles)('partitions every weighted %s candidate by its written operands and required answer', shape => {
        const bounds = fractionProductUpperBounds(contract, shape);
        for (const upper of bounds) {
            const domain = fractionProductDomain(contract, shape, createCanonicalNumericRange(upper));
            const total = domain.reduce((sum, row) => sum + row.weight, 0);
            const choices = productNumberProfiles[contract].filter(({value}) => value.shape === shape && value.upper === upper);
            const visited = choices.flatMap(({value}) => value.candidateIndices).sort((a, b) => a - b);
            expect(visited).toEqual(domain.map((_, index) => index));
            for (const {labels, value: profile, mass} of choices) {
                let weight = 0;
                for (const index of profile.candidateIndices) {
                    const row = domain[index]!;
                    weight += row.weight;
                    const data = contract === 'relation' ? buildFractionProductRelation(row, shape, 'rope')
                        : buildFractionProduct(row, shape, 'rope');
                    const factors = [original(data.multiplier), original(data.quantity)];
                    const quantities = [...factors, value(data.product),
                        {form: 'integer' as const, value: data.partition.equalPartsPerCopy},
                        {form: 'integer' as const, value: data.partition.selectedPartCount}];
                    if (data.kind === 'fraction-product') quantities.push(value(data.multiplierValue),
                        value(data.partition.onePartValue), value(data.partition.scaledQuantity));
                    else quantities.push(value(data.quantityValue));
                    expect(labels.filter(label => numberClaims.has(label))).toEqual(requiredNumberLabels(quantities, [factors]));
                }
                expect(mass * bounds.length).toBeCloseTo(weight / total, 12);
            }
        }
    });
});
