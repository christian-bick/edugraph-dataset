import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'region-revolution-relations',
    generalLabels: [Area.SolidOfRevolution, Area.Rotation]
};
export const RegionRevolutionRelationsGeneratorSchema = {} as const;
export type RegionRevolutionRelationsGeneratorConfig = ConfigFromSchema<typeof RegionRevolutionRelationsGeneratorSchema>;
