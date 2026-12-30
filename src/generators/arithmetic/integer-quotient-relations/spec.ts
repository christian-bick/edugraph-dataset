import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

// The domain exercise includes 0 ÷ n and at least one two-digit dividend.
const domain = [Area.NumberOperationResultTypes, Area.RationalNumberCharacterization, Scope.NumbersWithZero,
    Scope.SingleDigitDividend, Scope.SingleDigitLargestOperand] as const;
export const quotientProfiles = [
    [[...domain, Scope.NumbersWithoutNegatives], 'nonnegative-domain'],
    [[...domain, Scope.NumbersWithNegatives], 'signed-domain'],
    [[Area.RulesOfSigns, Area.FractionEquivalence, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero], 'relocate-sign']
] as const;

const alternatives = quotientProfiles.map(([labels]) => labels);
const supported = [...new Set(alternatives.flat())];
const resolveProfile = withLabelChoices(selectExactLabelSetMap(quotientProfiles), {
    kind: 'alternatives', alternatives,
    // The progression edge from signed to nonnegative contexts permits practice
    // at both levels. An explicit nonnegative request selects only nonnegative data.
    restrictions: [{whenAll: [Scope.NumbersWithoutNegatives], alternatives: [alternatives[0]!]}]
});

export const IntegerQuotientRelationsGeneratorSchema = {
    profile: [supported, resolveProfile, alternatives]
} as const;
export type IntegerQuotientRelationsGeneratorConfig = ConfigFromSchema<typeof IntegerQuotientRelationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'integer-quotient-relations',
    generalLabels: [Area.Division, Scope.IntegerDividend, Scope.IntegerDivisor, Scope.RationalNumbers,
        Scope.TwoDigitDividend, Scope.SingleDigitDivisor, Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand,
        Scope.TwoOperands, Scope.NumbersSmaller20]
};
