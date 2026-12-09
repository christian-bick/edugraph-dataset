import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-notation-context',
    generalLabels: [Ability.Interpretation, Ability.TextualReception, Scope.SymbolicAlgebraicRepresentation],
    compatibility: [requireTargetLabels('function-notation-context', [
        Area.NumericFunction, Area.FunctionNotation, Ability.Interpretation, Ability.TextualReception
    ])]
};
export const FunctionNotationContextViewSchema = {} as const;
export type FunctionNotationContextViewConfig = ConfigFromSchema<typeof FunctionNotationContextViewSchema>;
