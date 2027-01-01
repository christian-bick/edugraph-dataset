import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const solidFamilies = [
    [[Area.Prism], 'prism'], [[Area.Pyramid], 'pyramid'], [[Area.RightCircularCylinder], 'cylinder'], [[Area.RightCircularCone], 'cone'], [[Area.Sphere], 'sphere']
] as const;
const alternatives = solidFamilies.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'solid-family-attributes',
    generalLabels: [Area.ShapeClassification, Scope.ShapeAttributes, Scope.ThreeDimensional]
};
export const SolidFamilyAttributesGeneratorSchema = {
    family: [[...new Set(alternatives.flat())], selectExactLabelSetMap(solidFamilies), alternatives]
} as const;
export type SolidFamilyAttributesGeneratorConfig = ConfigFromSchema<typeof SolidFamilyAttributesGeneratorSchema>;
