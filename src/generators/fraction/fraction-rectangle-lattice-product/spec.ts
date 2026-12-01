import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {rectangleNumberProfiles} from '../rectangle-area-profiles.ts';

const profiles = rectangleNumberProfiles['lattice-product'];
export const spec: GeneratorSpec = {
    generatorId: 'fraction-rectangle-lattice-product',
    generalLabels: [Area.AreaCalculation, Area.Multiplication, Area.Rectangle, Scope.TwoOperands]
};

export const FractionRectangleLatticeProductGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(profile => profile.labels))],
        selectWeightedLabelSetMap(profiles.map(profile => [profile.labels, profile.value, profile.mass] as const)),
        profiles.map(profile => profile.labels)]
} as const;
export type FractionRectangleLatticeProductGeneratorConfig = ConfigFromSchema<typeof FractionRectangleLatticeProductGeneratorSchema>;
