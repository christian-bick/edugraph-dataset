import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {densityProfiles} from './domain.ts';
import {SpatialDensityRelationsGeneratorSchema as schema} from './spec.ts';

it.each([
    [Scope.ImperialAreaScale, 'imperial-area', 1500], [Scope.MetricAreaScale, 'metric-area', 1600],
    [Scope.ImperialVolumeScale, 'imperial-volume', 1600], [Scope.MetricVolumeScale, 'metric-volume', 1600]
] as const)('selects only the requested scale %s at the original frequencies', (scale, profile, total) => {
    const alternatives = normalizeSchemaChoices(schema, [scale], 'generator')[0]!.alternatives;
    let count = 0;
    for (const {labels, weight} of alternatives) {
        const group = densityProfiles[schema.profile[1]([...labels])!]!;
        expect(group.profile).toBe(profile);
        expect(weight).toBeCloseTo(group.rows.length / total);
        count += group.rows.length;
    }
    expect(count).toBe(total);
});
