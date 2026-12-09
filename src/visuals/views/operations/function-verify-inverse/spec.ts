import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-verify-inverse',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.CorrectnessEvaluation],
    compatibility: [requireTargetLabels('function-verify-inverse', [Area.FunctionInversion, Area.FunctionComposition, Ability.CorrectnessEvaluation])]
};
export const FunctionVerifyInverseViewSchema = {} as const;
export type FunctionVerifyInverseViewConfig = ConfigFromSchema<typeof FunctionVerifyInverseViewSchema>;
