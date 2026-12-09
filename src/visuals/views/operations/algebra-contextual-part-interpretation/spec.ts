import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation, Ability.Interpretation, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId: 'algebra-contextual-part-interpretation', generalLabels: claims,
    compatibility: [requireTargetLabels('interpret-contextual-expression-part', [Area.AlgebraicExpression, ...claims])]
};
export const AlgebraContextualPartInterpretationViewSchema = {} as const;
export type AlgebraContextualPartInterpretationViewConfig = ConfigFromSchema<typeof AlgebraContextualPartInterpretationViewSchema>;
