import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-notation-reading',
    generalLabels: [Area.FunctionNotation, Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation],
    compatibility: [requireTargetLabels('function-notation-reading', [Area.NumericFunction, Area.FunctionNotation, Ability.Interpretation])]
};
export const FunctionNotationReadingViewSchema = {} as const;
export type FunctionNotationReadingViewConfig = ConfigFromSchema<typeof FunctionNotationReadingViewSchema>;
