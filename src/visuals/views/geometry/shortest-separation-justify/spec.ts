import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ThreeDimensional, Ability.ProcedureExecution, Ability.DeductiveReasoning];
export const spec: ViewSpec = {viewId: 'shortest-separation-justify', generalLabels: claims,
    compatibility: [requireTargetLabels('justify-a-shortest-spatial-separation', claims), {
        id: 'two-spatial-affine-objects',
        dependencies: [{scope: 'generator', label: Area.Point}],
        predicate: context => !context.exact('generator', Area.Point)
    }]};
export const ShortestSeparationJustifyViewSchema = {} as const;
export type ShortestSeparationJustifyViewConfig = ConfigFromSchema<typeof ShortestSeparationJustifyViewSchema>;
