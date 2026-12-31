import {Area, Scope} from 'edugraph-ts/generated';
import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import type {FractionQuotientValue} from '../../../types/problems.ts';
import {rational} from '../../ratio/helpers.ts';
import {divisionGroupMeasures, divisionRangeRows, sampleDivisionRows} from './numeric-domain.ts';
import {divisionOperandProfiles, type DivisionGroupCountProfile, type DivisionOperandProfile, type WeightedDivisionOperands} from './operand-profiles.ts';

const ranges = [[5, Scope.NumbersSmaller5], [10, Scope.NumbersSmaller10], [20, Scope.NumbersSmaller20], [100, Scope.NumbersSmaller100]] as const;
export interface DivisionNumberProfile {
    operandProfile: DivisionOperandProfile;
    groupCountProfile: DivisionGroupCountProfile;
    range: CanonicalNumericRange;
    withMultiplication: boolean;
    candidateIndices: readonly number[];
}

const writtenNumber = (value: FractionQuotientValue): RequiredNumberQuantity => value.denominator === 1
    ? {form: 'integer', value: value.numerator} : {form: 'fraction', ...value};

function divisionNumberLabels({dividend, divisor}: WeightedDivisionOperands, withMultiplication: boolean) {
    const operands = [writtenNumber(dividend), writtenNumber(divisor)];
    const model = divisionGroupMeasures(dividend, divisor);
    const quotient = rational(model.dividendTicks, model.divisorTicks);
    // Every projection uses the common-part scale and requires the complete and remaining fractional groups.
    const quantities: RequiredNumberQuantity[] = [...operands, writtenNumber(quotient),
        {form: 'integer', value: model.completeGroups}, {form: 'fraction', numerator: 1, denominator: model.ticksPerWhole}];
    if (model.remainderTicks) quantities.push(writtenNumber(model.fractionalGroup));
    if (withMultiplication) quantities.push({form: 'fraction', numerator: quotient.numerator * divisor.numerator,
        denominator: quotient.denominator * divisor.denominator});
    return requiredNumberLabels(quantities, [operands]);
}

function partition(operandProfile: DivisionOperandProfile, groupCountProfile: DivisionGroupCountProfile,
    [upper, band]: typeof ranges[number], withMultiplication: boolean) {
    const range = Object.freeze(createCanonicalNumericRange(upper));
    const rows = divisionRangeRows(operandProfile, groupCountProfile, range);
    const cellMass = rows.reduce((sum, row) => sum + row.weight, 0);
    const {kind, proper} = divisionOperandProfiles[operandProfile];
    // The primary operand's magnitude routes the target even when another assessed value supplies a second magnitude.
    const primary = [kind === 'integer-by-fraction' ? Scope.IntegerDividend : Scope.FractionDividend,
        kind === 'fraction-by-integer' ? Scope.IntegerDivisor : Scope.FractionDivisor,
        ...(kind === 'integer-by-fraction' ? [Scope.SingleDigitDividend] : []),
        ...(kind === 'fraction-by-integer' ? [Scope.SingleDigitDivisor] : []),
        proper ? Scope.ProperFractions : Scope.ImproperFractions,
        groupCountProfile === 'zero' ? Scope.NumbersWithZero : Scope.NumbersWithoutZero, band];
    const groups = new Map<string, {labels: string[]; indices: number[]; mass: number; commonDenominator: boolean}>();
    for (const [index, row] of rows.entries()) {
        const commonDenominator = kind === 'fraction-by-fraction' && row.dividend.denominator === row.divisor.denominator;
        const labels = [...new Set([...primary, ...divisionNumberLabels(row, withMultiplication),
            ...(withMultiplication ? [Area.Multiplication] : [])])].sort();
        const key = JSON.stringify(labels);
        const group = groups.get(key) ?? {labels, indices: [], mass: 0, commonDenominator};
        group.indices.push(index);
        group.mass += row.weight;
        groups.set(key, group);
    }
    return [...groups.values()].map(({labels, indices, mass, commonDenominator}) => ({
        labels, mass: mass / cellMass, commonDenominator,
        value: Object.freeze({operandProfile, groupCountProfile, range, withMultiplication,
            candidateIndices: Object.freeze(indices)}) satisfies DivisionNumberProfile
    }));
}

export const divisionNumberProfiles = (Object.keys(divisionOperandProfiles) as DivisionOperandProfile[]).flatMap(operand =>
    (['zero', 'positive'] as const).flatMap(group => ranges.flatMap(range =>
        [false, true].flatMap(multiplication => partition(operand, group, range, multiplication)))));

// Select by the original operands. The quotient and the tick scale contribute additional number labels.
const choicesFor = (matches: (profile: typeof divisionNumberProfiles[number]) => boolean) =>
    divisionNumberProfiles.filter(matches).map(({labels}) => labels);

export const divisionChoices = {
    withoutMultiplication: choicesFor(({value}) => !value.withMultiplication),
    withMultiplication: choicesFor(({value}) => value.withMultiplication),
    proper: choicesFor(({value}) => divisionOperandProfiles[value.operandProfile].proper),
    improper: choicesFor(({value}) => !divisionOperandProfiles[value.operandProfile].proper),
    commonDenominator: choicesFor(profile => profile.commonDenominator),
    related: choicesFor(profile => profile.commonDenominator || profile.labels.includes(Scope.CommonNumerator))
};

function profileKey(value: DivisionNumberProfile): string {
    return JSON.stringify([value.operandProfile, value.groupCountProfile, value.range?.max, value.withMultiplication, value.candidateIndices?.[0]]);
}

const admitted = new Map(divisionNumberProfiles.map(({value}) => [profileKey(value), value]));

export function sampleDivisionNumberProfile(value: DivisionNumberProfile, draw: () => number) {
    const profile = admitted.get(profileKey(value));
    if (!profile || !Array.isArray(value.candidateIndices) || value.candidateIndices.length !== profile.candidateIndices.length
        || !profile.candidateIndices.every((index, i) => value.candidateIndices[i] === index)) {
        throw new GeneratorValidationError('fraction-division-relations', 'Choose a complete supported division number profile.');
    }
    const rows = divisionRangeRows(value.operandProfile, value.groupCountProfile, value.range);
    return sampleDivisionRows(profile.candidateIndices.map(index => rows[index]!), draw);
}
