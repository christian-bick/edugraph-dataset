import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'triangle-side-angle-attributes',
    generalLabels: [Area.Triangle, Area.ShapeClassification, Scope.ShapeAttributes]
};
export const TriangleSideAngleAttributesGeneratorSchema = {} as const;
export type TriangleSideAngleAttributesGeneratorConfig = ConfigFromSchema<typeof TriangleSideAngleAttributesGeneratorSchema>;
