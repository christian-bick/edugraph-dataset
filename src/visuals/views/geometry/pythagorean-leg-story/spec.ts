import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'pythagorean-leg-story',
    generalLabels: [Ability.ProcedureInversion, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('pythagorean-leg-story-request', [Area.RightTriangle, Ability.TextualReception]),
        {
            id: 'pythagorean-leg-story-support',
            dependencies: [{scope: 'generator', label: Area.RightTriangle}],
            predicate: context => context.exact('generator', Area.RightTriangle)
        }
    ]
};
export const PythagoreanLegStoryViewSchema = {} as const;
export type PythagoreanLegStoryViewConfig = ConfigFromSchema<typeof PythagoreanLegStoryViewSchema>;
