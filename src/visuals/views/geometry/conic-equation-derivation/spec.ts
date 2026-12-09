import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'conic-equation-derivation', generalLabels: [Ability.ProcedureDerivation],
    compatibility: [requireTargetLabels('conic-equation-derivation', [Area.Equation, Scope.CartesianCoordinateSystem, Scope.TwoVariables, Ability.ProcedureDerivation])]
};
export const ConicEquationDerivationViewSchema = {} as const;
export type ConicEquationDerivationViewConfig = ConfigFromSchema<typeof ConicEquationDerivationViewSchema>;
