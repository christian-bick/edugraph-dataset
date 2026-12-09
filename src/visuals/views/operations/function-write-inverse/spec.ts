import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-write-inverse',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    compatibility: [requireTargetLabels('function-write-inverse', [Area.FunctionInversion, Area.AlgebraicExpression, Ability.Formalization])]
};
export const FunctionWriteInverseViewSchema = {} as const;
export type FunctionWriteInverseViewConfig = ConfigFromSchema<typeof FunctionWriteInverseViewSchema>;
