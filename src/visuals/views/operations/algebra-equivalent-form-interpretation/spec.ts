import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskLabels = [
    Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation, Ability.Interpretation, Ability.TextualReception
];

export const spec: ViewSpec = {
    viewId: 'algebra-equivalent-form-interpretation',
    generalLabels: taskLabels,
    compatibility: [requireTargetLabels('interpret-contextual-equivalent-forms', [
        Area.AlgebraicExpression, Area.AlgebraicEquivalence, ...taskLabels
    ])]
};

export const AlgebraEquivalentFormInterpretationViewSchema = {} as const;
export type AlgebraEquivalentFormInterpretationViewConfig = ConfigFromSchema<typeof AlgebraEquivalentFormInterpretationViewSchema>;
