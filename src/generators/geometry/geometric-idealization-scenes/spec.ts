import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[Area.RightCircularCylinder, Area.VolumeCalculation], 'trunk'],
    [[Area.Rectangle, Area.AreaCalculation], 'plot']] as const;
const labels = profiles.map(([variant]) => variant);

export const spec: GeneratorSpec = {
    generatorId: 'geometric-idealization-scenes',
    generalLabels: [Area.GeometricIdealization]
};
export const GeometricIdealizationScenesGeneratorSchema = {
    scene: [labels.flat(), selectExactLabelSetMap(profiles), labels]
} as const;
export type GeometricIdealizationScenesGeneratorConfig = ConfigFromSchema<typeof GeometricIdealizationScenesGeneratorSchema>;
