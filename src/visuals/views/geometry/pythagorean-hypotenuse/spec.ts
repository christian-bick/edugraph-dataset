import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'pythagorean-hypotenuse',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('pythagorean-hypotenuse-request', [Area.RightTriangle]),
        {
            id: 'pythagorean-hypotenuse-support',
            dependencies: [{scope: 'generator', label: Area.RightTriangle}],
            predicate: context => context.exact('generator', Area.RightTriangle)
        }
    ]
};
export const PythagoreanHypotenuseViewSchema = {} as const;
export type PythagoreanHypotenuseViewConfig = ConfigFromSchema<typeof PythagoreanHypotenuseViewSchema>;
