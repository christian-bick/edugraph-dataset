import {Area, Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';
import {wholeFractionProfiles} from './profiles.ts';
export const spec: GeneratorSpec = {
    generatorId: 'fraction-whole-equivalence',
    generalLabels: [Area.FractionEquivalence, Scope.Equal, Scope.ImproperFractions, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives],
    compatibility: [targetLabelRule('whole-equivalence-single-fraction', [Scope.CommonDenominator, Scope.RelatedFractions],
        requested => !requested(Scope.CommonDenominator) && !requested(Scope.RelatedFractions))],
};
export const FractionWholeEquivalenceGeneratorSchema = {
    numberProfile: [[...new Set(wholeFractionProfiles.flatMap(profile => profile.labels))],
        selectWeightedLabelSetMap(wholeFractionProfiles.map(({labels, value, weight}) => [labels, value, weight] as const)),
        wholeFractionProfiles.map(profile => profile.labels)]
} as const;
export type FractionWholeEquivalenceGeneratorConfig = ConfigFromSchema<typeof FractionWholeEquivalenceGeneratorSchema>;
