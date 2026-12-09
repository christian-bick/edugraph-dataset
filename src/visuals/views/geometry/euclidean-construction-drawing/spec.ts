import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const tools = [
    [[Scope.Compass, Scope.Straightedge], 'instruments'],
    [[Scope.DigitalGeometryTool], 'software'],
    [[Scope.FoldingPaper], 'paper']
] as const;
export const spec: ViewSpec = {
    viewId: 'euclidean-construction-drawing',
    generalLabels: [Ability.ProcedureExecution, Ability.VisualArticulation],
    compatibility: [
        requireTargetLabels('draw-by-exact-operations', [Ability.ProcedureExecution, Ability.VisualArticulation]),
        {
            id: 'construction-medium-agrees-with-method',
            dependencies: [
                {scope: 'generator', label: Area.FoldingConstruction},
                {scope: 'view', label: Scope.FoldingPaper}
            ],
            predicate: labels => labels.has('generator', Area.FoldingConstruction) === labels.has('view', Scope.FoldingPaper)
        }
    ]
};
export const EuclideanConstructionDrawingViewSchema = {
    medium: [tools.flatMap<string>(([set]) => set), selectExactLabelSetMap(tools), tools.map(([set]) => set)]
} as const;
export type EuclideanConstructionDrawingViewConfig = ConfigFromSchema<typeof EuclideanConstructionDrawingViewSchema>;
