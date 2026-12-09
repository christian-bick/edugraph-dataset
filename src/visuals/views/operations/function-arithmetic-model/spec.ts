import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'function-arithmetic-model',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    compatibility: [requireTargetLabels('build-pointwise-function', [Area.FunctionArithmetic])]};
export const FunctionArithmeticModelViewSchema = {} as const;
export type FunctionArithmeticModelViewConfig = ConfigFromSchema<typeof FunctionArithmeticModelViewSchema>;
