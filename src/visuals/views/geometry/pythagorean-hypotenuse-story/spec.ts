import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'pythagorean-hypotenuse-story',
    generalLabels: [Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('pythagorean-hypotenuse-story-request', [Area.RightTriangle, Ability.TextualReception]),
        {
            id: 'pythagorean-hypotenuse-story-support',
            dependencies: [{scope: 'generator', label: Area.RightTriangle}],
            predicate: context => context.exact('generator', Area.RightTriangle)
        }
    ]
};
export const PythagoreanHypotenuseStoryViewSchema = {} as const;
export type PythagoreanHypotenuseStoryViewConfig = ConfigFromSchema<typeof PythagoreanHypotenuseStoryViewSchema>;
