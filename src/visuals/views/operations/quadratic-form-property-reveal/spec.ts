import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'quadratic-form-property-reveal',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.Interpretation],
    compatibility: [requireTargetLabels('quadratic-form-property-reveal', [Area.QuadraticExpressionDependence, Ability.Interpretation]), {
        id: 'quadratic-function-property',
        dependencies: [Area.FunctionZeros, Area.FunctionExtrema].map(label => ({scope: 'target' as const, label})),
        predicate: labels => labels.has('target', Area.FunctionZeros) || labels.has('target', Area.FunctionExtrema)
    }]
};
export const QuadraticFormPropertyRevealViewSchema = {} as const;
export type QuadraticFormPropertyRevealViewConfig = ConfigFromSchema<typeof QuadraticFormPropertyRevealViewSchema>;
