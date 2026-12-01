import {Area, Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';

export const scalingProfiles = [
    [[Scope.TwoDigitLargestOperand], {range: createCanonicalNumericRange(1000000), largestDigits: 2}],
    [[Scope.NumbersLarger5, Scope.TwoDigitLargestOperand], {range: createCanonicalNumericRange(1000000, 5), largestDigits: 2}],
    [[Scope.NumbersLarger10, Scope.ThreeDigitLargestOperand],
        {range: createCanonicalNumericRange(1000000, 10), largestDigits: 3}],
    [[Scope.NumbersLarger10, Scope.FourDigitLargestOperand],
        {range: createCanonicalNumericRange(1000000, 10), largestDigits: 4}],
    // No five-/six-digit leaf exists. Retain both source positions in this broader true capability.
    [[Scope.NumbersLarger10, Scope.MultipleDigitLargestOperand],
        {range: createCanonicalNumericRange(1000000, 10), largestDigits: 'five-or-more'}]
] as const;
const profileLabels: readonly string[] = [...new Set(scalingProfiles.flatMap(([labels]) => labels))];

export const spec: GeneratorSpec = {
    generatorId: 'place-value-scaling',
    generalLabels: [Area.PlaceValue, Area.ProportionalScaling, Area.Multiplication, Area.Division,
        Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.NumbersSmaller1000000, Scope.TwoOperands]
};

const profileValue = selectExactLabelSetMap(scalingProfiles);
const resolveProfile = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = labels.filter(label => profileLabels.includes(label));
    return scalingProfiles.find(([candidate]) => candidate.length === selected.length
        && candidate.every(label => selected.includes(label)))?.[1];
}), profileValue.labelChoices!);

export const PlaceValueScalingGeneratorSchema = {
    profile: [profileLabels, resolveProfile, scalingProfiles.map(([labels]) => labels)]
} as const;

export type PlaceValueScalingGeneratorConfig = ConfigFromSchema<typeof PlaceValueScalingGeneratorSchema>;
