import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'plane-model-parts',
    generalLabels: [Area.ShapeSynthesis, Scope.TwoDimensional]
};

const materials = [[Scope.Patternblocks, 'pattern-blocks'], [Scope.DigitalGeometryTool, 'digital-tiles']] as const;
export const PlaneModelPartsGeneratorSchema = {
    material: [materials.map(([label]) => label), selectExactLabelMap(materials)]
} as const;
export type PlaneModelPartsGeneratorConfig = ConfigFromSchema<typeof PlaneModelPartsGeneratorSchema>;
