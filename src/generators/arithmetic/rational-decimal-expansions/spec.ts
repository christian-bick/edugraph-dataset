import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {decimalExpansionPairs} from './domain.ts';

// Both assessed divisions have a one-digit numerator. The two denominators
// can have different widths, so retain every width represented in the pair.
const division = [Area.DecimalEquivalence, Area.DivisionStandardAlgorithm,
    Scope.IntegerDividend, Scope.SingleDigitDividend, Scope.IntegerDivisor, Scope.SingleDigitSmallestOperand];
const widths = [
    [Scope.SingleDigitDivisor, Scope.SingleDigitLargestOperand],
    [Scope.TwoDigitDivisor, Scope.TwoDigitLargestOperand],
    [Scope.ThreeDigitDivisor, Scope.ThreeDigitLargestOperand]
] as const;
export const divisionProfiles = [
    ['long-division', [1, 2]], ['two-digit-divisors', [2]], ['one-and-three-digit-divisors', [1, 3]]
] as const;
export const divisionChoices = divisionProfiles.map(([facet, digits]) => ({
    facet, labels: [...division, ...digits.flatMap(count => widths[count - 1]!)],
    pairs: decimalExpansionPairs.filter(pair => {
        const observed = new Set(pair.map(([, denominator]) => String(denominator).length));
        return digits.length === observed.size && digits.every(count => observed.has(count));
    })
}));

const facets = [
    ...divisionChoices.map(({labels, facet, pairs}) => [labels, facet, pairs.length / decimalExpansionPairs.length] as const),
    [[Area.RationalNumberCharacterization], 'decimal-behavior', 1],
    [[Area.DecimalEquivalence, Area.RationalNumberCharacterization], 'fraction-conversion', 1]
] as const;
const signs = [[Scope.NumbersWithoutNegatives, 1], [Scope.NumbersWithNegatives, -1]] as const;

export const RationalDecimalExpansionsGeneratorSchema = {
    facet: [[...new Set(facets.flatMap<string>(([labels]) => labels))], selectWeightedLabelSetMap(facets), facets.map(([labels]) => labels)],
    sign: [signs.map(([label]) => label), selectExactLabelMap(signs)]
} as const;
export type RationalDecimalExpansionsGeneratorConfig = ConfigFromSchema<typeof RationalDecimalExpansionsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'rational-decimal-expansions',
    generalLabels: [Scope.RationalNumbers, Scope.Base10, Scope.NumbersWithZero, Scope.NumbersSmaller100, Scope.TwoOperands]
};
