import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Area.RelationSatisfaction, Scope.VerbalAlgebraicRepresentation,
    Scope.SymbolicAlgebraicRepresentation, Ability.ResultInterpretation];

export const spec: ViewSpec = {
    viewId: 'contextual-constraint-viability',
    generalLabels: claims,
    compatibility: [requireTargetLabels('contextual-constraint-viability', claims)]
};
export const ContextualConstraintViabilityViewSchema = {} as const;
export type ContextualConstraintViabilityViewConfig = ConfigFromSchema<typeof ContextualConstraintViabilityViewSchema>;
