import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const materials = [
    [Scope.Patternblocks, 'pattern-blocks'],
    [Scope.DigitalGeometryTool, 'digital-tool'],
    [Scope.PhysicalGeometry, 'physical-cubes'],
    [Scope.GeometricNet, 'geometric-net'],
    [Scope.GeometrySticks, 'geometry-sticks']
] as const;
const materialLabels = materials.map(([label]) => label);
const claims = [Ability.VisualDecomposition, Ability.TextualArticulation];
const inventories = [Scope.TwoDimensional, Area.Cube, Area.RectangularPrism];

export const spec: ViewSpec = {
    viewId: 'shape-examine-model',
    generalLabels: claims,
    compatibility: [
        requireTargetLabels('investigate-how-model-parts-meet', [Area.ShapeDecomposition, Scope.ShapeAttributes, ...claims]),
        {
            id: 'connect-material-to-the-exact-geometric-inventory',
            dependencies: [
                ...materialLabels.flatMap(label => [{scope: 'target' as const, label}, {scope: 'view' as const, label}]),
                ...inventories.map(label => ({scope: 'generator' as const, label}))
            ],
            predicate: labels => materialLabels.some(material => {
                if (!labels.exact('target', material) || !labels.exact('view', material)) return false;
                switch (material) {
                    case Scope.Patternblocks: return labels.exact('generator', Scope.TwoDimensional);
                    case Scope.DigitalGeometryTool:
                        return labels.exact('generator', Scope.TwoDimensional) || labels.exact('generator', Area.Cube);
                    case Scope.PhysicalGeometry: return labels.exact('generator', Area.Cube);
                    case Scope.GeometricNet:
                    case Scope.GeometrySticks: return labels.exact('generator', Area.RectangularPrism);
                    default: return false;
                }
            })
        }
    ]
};

export const ShapeExamineModelViewSchema = {material: [materialLabels, selectExactLabelMap(materials)]} as const;
export type ShapeExamineModelViewConfig = ConfigFromSchema<typeof ShapeExamineModelViewSchema>;
