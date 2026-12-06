import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'pythagorean-leg',
    generalLabels: [Ability.ProcedureInversion],
    compatibility: [
        requireTargetLabels('pythagorean-leg-request', [Area.RightTriangle]),
        {
            id: 'pythagorean-leg-support',
            dependencies: [{scope: 'generator', label: Area.RightTriangle}],
            predicate: context => context.exact('generator', Area.RightTriangle)
        }
    ]
};
export const PythagoreanLegViewSchema = {} as const;
export type PythagoreanLegViewConfig = ConfigFromSchema<typeof PythagoreanLegViewSchema>;
