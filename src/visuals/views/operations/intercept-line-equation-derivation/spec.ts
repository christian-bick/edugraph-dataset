import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'intercept-line-equation-derivation',
    generalLabels: [Scope.CartesianCoordinateSystem, Area.Equation, Ability.ProcedureDerivation, Ability.Formalization],
    compatibility: [requireTargetLabels('intercept-line-equation-derivation-task', [Area.Slope, Area.AffineExpressionDependence, Area.ConstantTerm])]
};
export const InterceptLineEquationDerivationViewSchema = {} as const;
export type InterceptLineEquationDerivationViewConfig = ConfigFromSchema<typeof InterceptLineEquationDerivationViewSchema>;
