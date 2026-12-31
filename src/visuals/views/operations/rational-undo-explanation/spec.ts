import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-undo-explanation',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureUnderstanding, Ability.TextualArticulation],
    compatibility: [
        requireTargetLabels('explain-additive-undo', [Area.Addition, Area.Subtraction, Scope.RationalNumbers,
            Ability.ProcedureUnderstanding, Ability.TextualArticulation]),
        {
            id: 'selected-addition-then-subtraction',
            dependencies: [Area.Addition, Area.Subtraction].map(label => ({scope: 'generator' as const, label})),
            predicate: labels => labels.exact('generator', Area.Addition) && labels.exact('generator', Area.Subtraction)
        }
    ]
};

export const RationalUndoExplanationViewSchema = {} as const;
export type RationalUndoExplanationViewConfig = ConfigFromSchema<typeof RationalUndoExplanationViewSchema>;
