import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'inverse-proportion-model',
    generalLabels: [Area.AlgebraicModeling, Area.Equation, Ability.Formalization, Scope.ArabicNumerals, Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('solve-fixed-route-model', [
            Area.AlgebraicModeling, Area.Equation, Ability.Formalization, Area.InverseProportionalDependence, Ability.ProcedureExecution, Ability.TextualReception
        ]),
        {
            id: 'fixed-route-length-and-time-units',
            dependencies: [Scope.KilometerScale, Scope.HourIntervals].map(label => ({scope: 'generator' as const, label})),
            predicate: labels => labels.exact('generator', Scope.KilometerScale) && labels.exact('generator', Scope.HourIntervals)
        }
    ]
};

export const InverseProportionModelViewSchema = {} as const;
export type InverseProportionModelViewConfig = ConfigFromSchema<typeof InverseProportionModelViewSchema>;
