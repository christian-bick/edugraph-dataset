import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-undo-input',
    generalLabels: [Area.Equation, Scope.ArabicNumerals, Ability.ProcedureInversion],
    compatibility: [requireTargetLabels('recover-rational-input-using-inverse', [
        Area.Equation, Scope.RationalNumbers, Ability.ProcedureInversion
    ])]
};

export const RationalUndoInputViewSchema = {} as const;
export type RationalUndoInputViewConfig = ConfigFromSchema<typeof RationalUndoInputViewSchema>;
