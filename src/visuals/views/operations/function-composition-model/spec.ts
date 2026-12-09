import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'function-composition-model',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    compatibility: [requireTargetLabels('build-ordered-composite', [Area.FunctionComposition, Ability.Formalization])]};
export const FunctionCompositionModelViewSchema = {} as const;
export type FunctionCompositionModelViewConfig = ConfigFromSchema<typeof FunctionCompositionModelViewSchema>;
