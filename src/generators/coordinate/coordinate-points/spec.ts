import {Area, Scope} from 'edugraph-ts/generated';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {coordinateQuantityProfiles} from './quantity-profiles.ts';

const mappings = coordinateQuantityProfiles.map(profile => [profile.labels, profile.config, profile.weight] as const);
const resolveQuantityProfile = selectWeightedLabelSetMap(mappings, {restrictions: [{
    // Integer-valued witnesses in fractional/decimal tasks do not widen integer-only requests.
    whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers, Scope.DecimalNumbers], relation: 'capability',
    alternatives: coordinateQuantityProfiles.filter(profile => profile.config.numberKind === 'integer').map(profile => profile.labels)
}, {
    // Preserve the original empty quadrant-evidence default, independently of numeric refinements.
    whenNone: [Area.Quadrants, Area.SignNotation],
    alternatives: coordinateQuantityProfiles.filter(profile => profile.config.quadrantEvidence === 'ordinary').map(profile => profile.labels)
}]});

export const spec: GeneratorSpec = {
    generatorId: 'coordinate-points',
    generalLabels: [Area.OrderedCoordinatePair]
};
export const CoordinatePointsGeneratorSchema = {
    quantityProfile: [[...new Set(mappings.flatMap(([labels]) => labels))], resolveQuantityProfile, mappings.map(([labels]) => labels)]
} as const;
export type CoordinatePointsGeneratorConfig = ConfigFromSchema<typeof CoordinatePointsGeneratorSchema>;
