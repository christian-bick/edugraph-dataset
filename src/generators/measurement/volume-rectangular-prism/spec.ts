import {Area, Scope} from 'edugraph-ts/generated';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {prismQuantityProfiles, prismRelationProfiles} from './quantity-profiles.ts';

const mappings = prismQuantityProfiles.map(profile => [profile.labels, profile.config, profile.weight] as const);
const relationLabels = [...new Set(prismRelationProfiles.flatMap(([labels]): readonly string[] => labels))];
const resolveQuantityProfile = selectWeightedLabelSetMap(mappings, {restrictions: [{
    // Integral counts inside fractional tasks must not widen integer-only target admission.
    whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers], relation: 'capability',
    alternatives: prismQuantityProfiles.filter(profile => profile.config.numberDomain === 'integer').map(profile => profile.labels)
}, ...prismRelationProfiles.map(([labels, relationProfile]) => ({
    // Retain every original exact relation binding before refining its number-kind claims.
    whenAll: labels, whenNone: relationLabels.filter(label => !(labels as readonly string[]).includes(label)),
    alternatives: prismQuantityProfiles.filter(profile => profile.config.relationProfile === relationProfile).map(profile => profile.labels)
}))]});

export const spec: GeneratorSpec = {
    generatorId: 'volume-rectangular-prism',
    generalLabels: [Area.VolumeCalculation, Area.RectangularPrism, Area.Multiplication]
};
export const VolumeRectangularPrismGeneratorSchema = {
    quantityProfile: [[...new Set(mappings.flatMap(([labels]) => labels))], resolveQuantityProfile, mappings.map(([labels]) => labels)]
} as const;
export type VolumeRectangularPrismGeneratorConfig = ConfigFromSchema<typeof VolumeRectangularPrismGeneratorSchema>;
