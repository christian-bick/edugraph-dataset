import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskLabels = [Ability.ProcedureIdentification, Ability.ProcedureExecution, Scope.ConversionRepresentation];

export const spec: ViewSpec = {
    viewId: 'rational-form-choice',
    generalLabels: [...taskLabels, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('convert-rational-form-to-calculate', [
        Area.ArithmeticEvaluation, Scope.MultiStep, Scope.RationalNumbers, ...taskLabels
    ])]
};

export const RationalFormChoiceViewSchema = {} as const;
export type RationalFormChoiceViewConfig = ConfigFromSchema<typeof RationalFormChoiceViewSchema>;
