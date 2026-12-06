import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'origin-line-equation-derivation',
    generalLabels: [Scope.CartesianCoordinateSystem, Area.ProportionExpression, Ability.ProcedureDerivation, Ability.Formalization],
    compatibility: [requireTargetLabels('origin-line-equation-derivation-task', [Area.Slope, Area.DirectProportionalDependence])]
};
export const OriginLineEquationDerivationViewSchema = {} as const;
export type OriginLineEquationDerivationViewConfig = ConfigFromSchema<typeof OriginLineEquationDerivationViewSchema>;
