import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.TextualReception, Ability.ProcedureExecution];

export const spec: ViewSpec = {
    viewId: 'everyday-quantity-problem',
    generalLabels: [Scope.ArabicNumerals, Scope.VerbalAlgebraicRepresentation, ...abilities],
    compatibility: [
        requireTargetLabels('everyday-quantity-problem', [Area.NumericFunction, Area.DirectProportionalDependence, Area.ProportionalScaling, ...abilities]),
        {
            id: 'provided-proportional-scaling',
            dependencies: [Area.DirectProportionalDependence, Area.ProportionalScaling].map(label => ({scope: 'generator' as const, label})),
            predicate: labels => labels.exact('generator', Area.DirectProportionalDependence)
                && labels.exact('generator', Area.ProportionalScaling)
        }
    ]
};

export const EverydayQuantityProblemViewSchema = {} as const;
export type EverydayQuantityProblemViewConfig = ConfigFromSchema<typeof EverydayQuantityProblemViewSchema>;
