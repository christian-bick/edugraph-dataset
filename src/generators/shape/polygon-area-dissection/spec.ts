import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const families = [
    [[Area.RightTriangle, Area.ShapeSynthesis], 'right-triangle'],
    [[Area.AcuteTriangle, Area.ShapeDecomposition], 'acute-triangle'],
    [[Area.ObtuseTriangle, Area.ShapeDecomposition], 'obtuse-triangle'],
    [[Area.Parallelogram, Area.ShapeSynthesis], 'parallelogram'],
    [[Area.Rhombus, Area.ShapeDecomposition], 'rhombus'],
    [[Area.Trapezoid, Area.ShapeDecomposition], 'trapezoid'],
    [[Area.Kite, Area.ShapeDecomposition], 'kite'],
    [[Area.Polygon, Area.ShapeDecomposition], 'polygon'],
    [[Area.Triangle, Area.ShapeDecomposition, Area.Addition], 'triangle-pieces']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'polygon-area-dissection',
    generalLabels: [Area.AreaCalculation],
    compatibility: [{
        id: 'triangle-piece-area-request',
        dependencies: [
            {scope: 'generator', label: Area.Addition},
            {scope: 'target', label: Area.Triangle},
            {scope: 'target', label: Area.Addition}
        ],
        predicate: labels => !labels.has('generator', Area.Addition)
            || (labels.exact('target', Area.Triangle) && labels.exact('target', Area.Addition))
    }]
};
export const PolygonAreaDissectionGeneratorSchema = {
    family: [[...new Set(families.flatMap(([labels]) => labels))], selectExactLabelSetMap(families), families.map(([labels]) => labels)]
} as const;
export type PolygonAreaDissectionGeneratorConfig = ConfigFromSchema<typeof PolygonAreaDissectionGeneratorSchema>;
