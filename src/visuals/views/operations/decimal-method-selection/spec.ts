import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureApplicability, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'decimal-method-selection',
    generalLabels: [Scope.ArabicNumerals, ...abilities],
    compatibility: [requireTargetLabels('select-and-describe-an-applicable-decimal-method', [Scope.DecimalNumbers, ...abilities])]
};

export const DecimalMethodSelectionViewSchema = {} as const;
export type DecimalMethodSelectionViewConfig = ConfigFromSchema<typeof DecimalMethodSelectionViewSchema>;
