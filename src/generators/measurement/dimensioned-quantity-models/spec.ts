import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'dimensioned-quantity-models',
    generalLabels: [Area.UnitDimensionality]
};

export const DimensionedQuantityModelsGeneratorSchema = {
    requireMultistep: [[Scope.MultiStep], hasLabel(Scope.MultiStep)]
} as const;
export type DimensionedQuantityModelsGeneratorConfig = ConfigFromSchema<typeof DimensionedQuantityModelsGeneratorSchema>;
