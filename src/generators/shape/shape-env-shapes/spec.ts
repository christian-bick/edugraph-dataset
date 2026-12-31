import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {selectExactMatch} from '../../../lib/resolvers.ts';

const wholeObjectShapes = [Area.Cube, Area.Sphere, Area.Cone, Area.Cylinder] as const;

export const spec: GeneratorSpec = {
    generatorId: 'shape-env-shapes',
    generalLabels: [
        Area.ShapeNaming,
        Scope.PhysicalGeometry
    ],
    compatibility: [{
        id: 'whole-solid-needs-an-explicit-physical-context',
        dependencies: [
            {scope: 'target', label: Scope.PhysicalGeometry},
            ...wholeObjectShapes.map(label => ({scope: 'generator' as const, label}))
        ],
        predicate: labels => labels.has('target', Scope.PhysicalGeometry)
            || !wholeObjectShapes.some(label => labels.exact('generator', label))
    }]
};


export const ShapeEnvShapesGeneratorSchema = {
    classify: [
        [
            Area.Circle,
            Area.Square,
            Area.Rectangle,
            Area.Triangle,
            Area.Hexagon,
            ...wholeObjectShapes
        ],
        selectExactMatch
    ],
} as const;

export type ShapeEnvShapesGeneratorConfig = ConfigFromSchema<typeof ShapeEnvShapesGeneratorSchema>;
