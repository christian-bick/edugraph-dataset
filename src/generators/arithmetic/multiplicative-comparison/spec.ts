import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {comparisonDomain, referencesForScale, type ComparisonOperation} from './domain.ts';

export const spec: GeneratorSpec = {
    generatorId: 'multiplicative-comparison',
    generalLabels: [
        Area.ProportionalScaling,
        Scope.SingleStep,
        Scope.TwoOperands,
        Scope.IntegerNumbers,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero
    ]
};

function widthLabels(operation: ComparisonOperation, wide: boolean) {
    if (operation === 'multiplication') return [Area.Multiplication, Scope.SingleDigitSmallestOperand,
        wide ? Scope.TwoDigitLargestOperand : Scope.SingleDigitLargestOperand];
    const single = operation === 'division-single';
    return [Area.Division, Scope.IntegerDividend, Scope.IntegerDivisor,
        single ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand,
        single ? Scope.SingleDigitDividend : Scope.TwoDigitDividend,
        wide ? Scope.TwoDigitSmallestOperand : Scope.SingleDigitSmallestOperand,
        wide ? Scope.TwoDigitDivisor : Scope.SingleDigitDivisor];
}

const operations: ComparisonOperation[] = ['multiplication', 'division-single', 'division-two'];
const profiles = operations.flatMap(operation => canonicalRangeProfiles.filter(p => p.range.max <= 100)
    .flatMap(({labels, range}) => {
        // Split each existing band by the width of the reference (product) or the
        // actual divisor. Both possible division directions contribute equal mass.
        const parts = [false, true].map(wide => {
            const profile = {operation, range, wide};
            const weight = comparisonDomain(profile).reduce((sum, row) => sum + 1 / referencesForScale(row.scaleFactor), 0);
            return {profile, weight};
        });
        const total = parts[0]!.weight + parts[1]!.weight;
        return parts.filter(p => p.weight > 0).map(({profile, weight}) =>
            [[...widthLabels(operation, profile.wide), ...labels], profile, weight / total] as const);
    }));
const choices = profiles.map(([labels]) => labels);
export const MultiplicativeComparisonGeneratorSchema = {
    profile: [[...new Set(choices.flat())], selectWeightedLabelSetMap(profiles), choices]
} as const;

export type MultiplicativeComparisonGeneratorConfig = ConfigFromSchema<typeof MultiplicativeComparisonGeneratorSchema>;
