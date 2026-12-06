import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'polygon-area-decomposition-story',
    generalLabels: [Ability.ProcedureExecution, Ability.VisualDecomposition, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('polygon-area-decomposition-story-task', [Area.AreaCalculation, Area.ShapeDecomposition, Ability.TextualReception]),
        {
            id: 'rectangular-piece-story',
            dependencies: [
                {scope: 'generator', label: Area.Rectangle},
                {scope: 'generator', label: Area.DistributiveLaw},
                {scope: 'target', label: Area.Quadrilateral},
                {scope: 'target', label: Area.Addition}
            ],
            predicate: labels => !labels.exact('generator', Area.Rectangle)
                || (labels.exact('target', Area.Quadrilateral) && labels.exact('target', Area.Addition)
                    && !labels.has('generator', Area.DistributiveLaw))
        }
    ]
};
export const PolygonAreaDecompositionStoryViewSchema = {} as const;
export type PolygonAreaDecompositionStoryViewConfig = ConfigFromSchema<typeof PolygonAreaDecompositionStoryViewSchema>;
