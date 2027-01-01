import {Ability, Area, Scope} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'inverse-proportion-value',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('solve-fixed-route-value', [
            Area.InverseProportionalDependence, Ability.ProcedureExecution, Ability.TextualReception
        ]),
        {
            id: 'fixed-route-length-and-time-units',
            dependencies: [Scope.KilometerScale, Scope.HourIntervals].map(label => ({scope: 'generator' as const, label})),
            predicate: labels => labels.exact('generator', Scope.KilometerScale) && labels.exact('generator', Scope.HourIntervals)
        },
        rejectTargetLabels('direct-fixed-route-calculation', [Area.AlgebraicModeling])
    ]
};

export const InverseProportionValueViewSchema = {} as const;
export type InverseProportionValueViewConfig = ConfigFromSchema<typeof InverseProportionValueViewSchema>;
