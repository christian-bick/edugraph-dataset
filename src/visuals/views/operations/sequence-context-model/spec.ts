import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sequence-context-model',
    generalLabels: [Scope.VerbalAlgebraicRepresentation, Ability.Formalization],
    compatibility: [requireTargetLabels('sequence-context-model', [Area.AlgebraicModeling, Scope.VerbalAlgebraicRepresentation, Ability.Formalization])]
};
export const SequenceContextModelViewSchema = {
    recursive: [[Scope.SymbolicAlgebraicRepresentation], hasLabel(Scope.SymbolicAlgebraicRepresentation)]
} as const;
export type SequenceContextModelViewConfig = ConfigFromSchema<typeof SequenceContextModelViewSchema>;
