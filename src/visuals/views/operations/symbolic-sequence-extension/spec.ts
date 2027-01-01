import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization, Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId: 'symbolic-sequence-extension', generalLabels: claims,
    compatibility: [requireTargetLabels('continue-a-symbolic-sequence', [Area.GeneralizedVariable, Area.PatternGeneration, ...claims])]
};
export const SymbolicSequenceExtensionViewSchema = {} as const;
export type SymbolicSequenceExtensionViewConfig = ConfigFromSchema<typeof SymbolicSequenceExtensionViewSchema>;
