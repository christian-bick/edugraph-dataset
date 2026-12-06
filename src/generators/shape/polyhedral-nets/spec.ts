import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const solidFamilies = [
    [[Area.RectangularPrism], 'rectangular-prism'],
    [[Area.Prism, Area.Triangle], 'triangular-prism'],
    [[Area.Pyramid], 'pyramid']
] as const;
const mathematicalRelations = [
    [[], 'boundary-incidence'],
    [[Area.SurfaceAreaCalculation], 'surface-additivity'],
    [[Area.SurfaceAreaCalculation, Area.Addition], 'surface-additivity']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'polyhedral-nets',
    generalLabels: [Area.ShapeDecomposition],
    compatibility: [{
        id: 'preserve-explicit-exterior-face-addition',
        dependencies: [{scope: 'target', label: Area.Addition}, {scope: 'generator', label: Area.Addition},
            {scope: 'generator', label: Area.Triangle}],
        predicate: labels => labels.has('target', Area.Addition)
            ? labels.has('generator', Area.Addition) && labels.exact('generator', Area.Triangle)
            : !labels.has('generator', Area.Addition)
    }]
};

export const PolyhedralNetsGeneratorSchema = {
    solidFamily: [[Area.RectangularPrism, Area.Prism, Area.Triangle, Area.Pyramid],
        selectExactLabelSetMap(solidFamilies), solidFamilies.map(([labels]) => labels)],
    mathematicalRelation: [[Area.SurfaceAreaCalculation, Area.Addition], selectExactLabelSetMap(mathematicalRelations),
        mathematicalRelations.map(([labels]) => labels)]
} as const;

export type PolyhedralNetsGeneratorConfig = ConfigFromSchema<typeof PolyhedralNetsGeneratorSchema>;
