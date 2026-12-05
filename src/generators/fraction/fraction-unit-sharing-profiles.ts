import {Area, Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../lib/errors.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../lib/fraction-claims.ts';
import {random} from '../../lib/random.ts';
import {targetLabelRule} from '../compatibility-rules.ts';
import {unitSharingPairs, type UnitSharingContract, type UnitSharingProfile} from './fraction-unit-sharing-domain.ts';

const relations = [
    [undefined, 'unit-dividend-basic'], [Area.Multiplication, 'unit-dividend-inverse'],
    [Area.Equation, 'unit-dividend-equation']
] as const;
const ranges = [[Scope.NumbersSmaller5, 5], [Scope.NumbersSmaller10, 10],
    [Scope.NumbersSmaller20, 20], [Scope.NumbersSmaller100, 100]] as const;
type UnitSharingPair = readonly [denominator: number, recipients: number];
export type UnitSharingDraw = Readonly<{
    relation: UnitSharingProfile;
    upper: number;
    pairs: readonly UnitSharingPair[];
}>;

/** Each division and inverse multiplication combines one fraction with one whole. */
export const unitSharingCompatibility = [
    targetLabelRule('fraction-notation-original-wholes', [Scope.FractionNumbers, Scope.UnitFractions],
        selected => !selected(Scope.FractionNumbers) || selected(Scope.UnitFractions)),
    targetLabelRule('unit-sharing-fraction-operands',
        [Scope.RelatedFractions, Scope.CommonDenominator, Scope.CommonNumerator, Scope.UnlikeDenominators],
        selected => ![Scope.RelatedFractions, Scope.CommonDenominator, Scope.CommonNumerator, Scope.UnlikeDenominators].some(selected)),
    targetLabelRule('unit-sharing-fraction-dividend',
        [Scope.IntegerNumbers, Scope.FractionDividend, Scope.UnitFractions],
        selected => !selected(Scope.IntegerNumbers) || selected(Scope.FractionDividend) || selected(Scope.UnitFractions))
];

export function unitSharingNumberLabels([b, n]: UnitSharingPair, relation: UnitSharingProfile): string[] {
    const quantities: RequiredNumberQuantity[] = [
        {form: 'fraction', numerator: 1, denominator: b},
        {form: 'integer', value: n},
        {form: 'fraction', numerator: 1, denominator: b * n}
    ];
    // The assessed inverse writes the exact product before simplifying it to the original amount.
    if (relation === 'unit-dividend-inverse') quantities.push({form: 'fraction', numerator: n, denominator: b * n});
    return requiredNumberLabels(quantities);
}

function choices(contract: UnitSharingContract) {
    return ranges.slice(0, contract === 'partition' ? ranges.length : 2).flatMap(([range, upper]) => {
        const native = unitSharingPairs(contract, createCanonicalNumericRange(upper));
        return relations.flatMap(([area, relation]) => {
            const groups = new Map<string, {labels: string[]; pairs: UnitSharingPair[]}>();
            for (const pair of native) {
                const labels = [range, ...(area ? [area] : []), ...unitSharingNumberLabels(pair, relation)];
                const key = JSON.stringify(labels);
                const group = groups.get(key) ?? {labels, pairs: []};
                group.pairs.push(pair);
                groups.set(key, group);
            }
            return [...groups.values()].map(({labels, pairs}) => ({
                labels, value: {relation, upper, pairs} as UnitSharingDraw, mass: pairs.length / native.length
            }));
        });
    });
}

export const unitSharingChoices = {
    partition: choices('partition'), sharing: choices('sharing')
} as const;

export function sampleUnitSharing(contract: UnitSharingContract, profile: UnitSharingDraw | undefined): UnitSharingPair {
    const canonical = profile && Array.isArray(profile.pairs) && unitSharingChoices[contract].find(({value}) =>
        value.relation === profile.relation && value.upper === profile.upper && value.pairs.length === profile.pairs.length
        && value.pairs.every(([b, n], index) => b === profile.pairs[index]?.[0] && n === profile.pairs[index]?.[1]));
    if (!canonical) throw new GeneratorValidationError('fraction-unit-sharing', 'Choose an admitted unit-sharing profile.');
    return canonical.value.pairs[Math.floor(random() * canonical.value.pairs.length)]!;
}
