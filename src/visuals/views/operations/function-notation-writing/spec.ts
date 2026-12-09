import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-notation-writing',
    generalLabels: [Area.FunctionNotation, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    compatibility: [requireTargetLabels('function-notation-writing', [Area.NumericFunction, Area.FunctionNotation, Ability.Formalization])]
};
export const FunctionNotationWritingViewSchema = {} as const;
export type FunctionNotationWritingViewConfig = ConfigFromSchema<typeof FunctionNotationWritingViewSchema>;
