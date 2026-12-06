import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const presentations = [
    [[Area.LinearShapeDrawing], 'freehand'],
    [[Area.CircularShapeDrawing], 'freehand'],
    [[Area.LinearShapeDrawing, Scope.DigitalGeometryTool], 'digital'],
    [[Area.CircularShapeDrawing, Scope.DigitalGeometryTool], 'digital'],
    [[Area.LinearShapeDrawing, Scope.PhysicalRuler, Scope.Protractor], 'physical-tools'],
    [[Area.CircularShapeDrawing, Scope.PhysicalRuler, Scope.Compass], 'physical-tools']
] as const;
const tools = [Scope.DigitalGeometryTool, Scope.PhysicalRuler] as const;

export const spec: ViewSpec = {
    viewId: 'shape-construct-measured-figure',
    generalLabels: [Ability.VisualArticulation],
    compatibility: [{
        id: 'measured-construction-matches-figure-and-tools',
        dependencies: [
            {scope: 'generator', label: Area.Circle},
            {scope: 'view', label: Area.CircularShapeDrawing},
            {scope: 'target', label: Area.CircularShapeDrawing},
            {scope: 'target', label: Area.LinearShapeDrawing},
            ...tools.flatMap(label => [{scope: 'view' as const, label}, {scope: 'target' as const, label}])
        ],
        predicate: context => {
            const circle = context.has('view', Area.CircularShapeDrawing);
            return circle === context.has('generator', Area.Circle)
                && context.has('target', circle ? Area.CircularShapeDrawing : Area.LinearShapeDrawing)
                && tools.every(tool => context.has('view', tool) === context.has('target', tool));
        }
    }]
};

export const ShapeConstructMeasuredFigureViewSchema = {
    presentation: [[Area.LinearShapeDrawing, Area.CircularShapeDrawing, ...tools, Scope.Protractor, Scope.Compass],
        selectExactLabelSetMap(presentations), presentations.map(([labels]) => labels)]
} as const;

export type ShapeConstructMeasuredFigureViewConfig = ConfigFromSchema<typeof ShapeConstructMeasuredFigureViewSchema>;
