import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {rectangleNumberProfiles} from '../rectangle-area-profiles.ts';

const profiles = rectangleNumberProfiles['tiling-proof'];
export const spec: GeneratorSpec = {
    generatorId: 'fraction-rectangle-tiling',
    generalLabels: [Area.AreaCalculation, Area.Multiplication, Area.Square, Scope.TwoOperands]
};

export const FractionRectangleTilingGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(profile => profile.labels))],
        selectWeightedLabelSetMap(profiles.map(profile => [profile.labels, profile.value, profile.mass] as const)),
        profiles.map(profile => profile.labels)]
} as const;
export type FractionRectangleTilingGeneratorConfig = ConfigFromSchema<typeof FractionRectangleTilingGeneratorSchema>;
