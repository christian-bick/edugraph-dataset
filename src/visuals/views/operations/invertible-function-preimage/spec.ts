import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'invertible-function-preimage',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureInversion],
    compatibility: [requireTargetLabels('invertible-function-preimage', [Area.EquationSolving, Area.OneToOneFunction, Ability.ProcedureInversion])]
};
export const InvertibleFunctionPreimageViewSchema = {} as const;
export type InvertibleFunctionPreimageViewConfig = ConfigFromSchema<typeof InvertibleFunctionPreimageViewSchema>;
