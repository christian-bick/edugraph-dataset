import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const degreeReference = [[[], false], [[Scope.DegreeScale], true]] as const;

export const spec: ViewSpec = {
    viewId: 'plane-transformation-experiment',
    generalLabels: [Ability.HypothesisValidation, Scope.VisualGeometry],
    compatibility: [
        {
            id: 'experiment-plane-motion-relation',
            dependencies: [
                {scope: 'generator', label: Area.Line},
                {scope: 'generator', label: Area.LineSegment},
                {scope: 'generator', label: Area.Angle},
                {scope: 'generator', label: Area.ParallelismRelation},
                {scope: 'view', label: Scope.DegreeScale}
            ],
            predicate: context => {
                if (context.exact('generator', Area.Angle)) return context.exact('view', Scope.DegreeScale);
                return !context.exact('view', Scope.DegreeScale) && (
                    context.exact('generator', Area.Line) || context.exact('generator', Area.LineSegment)
                    || context.exact('generator', Area.ParallelismRelation)
                );
            }
        }
    ]
};
export const PlaneTransformationExperimentViewSchema = {
    degreeReference: [[Scope.DegreeScale], selectExactLabelSetMap(degreeReference), degreeReference.map(([labels]) => labels)]
} as const;
export type PlaneTransformationExperimentViewConfig = ConfigFromSchema<typeof PlaneTransformationExperimentViewSchema>;
