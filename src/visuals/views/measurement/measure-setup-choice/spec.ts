import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'measure-setup-choice',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureApplicability],
    compatibility: [requireTargetLabels('choose-a-valid-measurement-setup', [Ability.ProcedureApplicability])]
};

export const MeasureSetupChoiceViewSchema = {} as const;
export type MeasureSetupChoiceViewConfig = ConfigFromSchema<typeof MeasureSetupChoiceViewSchema>;
