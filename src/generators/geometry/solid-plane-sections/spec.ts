import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const solids = [
    [[Area.RectangularPrism], 'rectangular-prism'],
    [[Area.Pyramid, Area.Rectangle], 'rectangular-pyramid']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'solid-plane-sections',
    generalLabels: [Area.Plane, Area.IntersectionRelation]
};

export const SolidPlaneSectionsGeneratorSchema = {
    solid: [[...new Set(solids.flatMap(([labels]) => labels))], selectExactLabelSetMap(solids), solids.map(([labels]) => labels)]
} as const;
export type SolidPlaneSectionsGeneratorConfig = ConfigFromSchema<typeof SolidPlaneSectionsGeneratorSchema>;
