import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'solid-rigid-motions',
    generalLabels: [Scope.ThreeDimensional]
};

const profiles = [[Area.Rotation, 'rotation'], [Area.Reflection, 'reflection'], [Area.Translation, 'translation']] as const;
export const SolidRigidMotionsGeneratorSchema = {
    motion: [profiles.map(([area]) => area), selectExactLabelMap(profiles), profiles.map(([area]) => [area])]
} as const;
export type SolidRigidMotionsGeneratorConfig = ConfigFromSchema<typeof SolidRigidMotionsGeneratorSchema>;
