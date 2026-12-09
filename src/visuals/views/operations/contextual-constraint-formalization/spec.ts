import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Area.AlgebraicModeling, Scope.VerbalAlgebraicRepresentation,
    Scope.SymbolicAlgebraicRepresentation, Ability.Formalization];

export const spec: ViewSpec = {
    viewId: 'contextual-constraint-formalization',
    generalLabels: claims,
    compatibility: [requireTargetLabels('contextual-constraint-formalization', claims)]
};
export const ContextualConstraintFormalizationViewSchema = {} as const;
export type ContextualConstraintFormalizationViewConfig = ConfigFromSchema<typeof ContextualConstraintFormalizationViewSchema>;
