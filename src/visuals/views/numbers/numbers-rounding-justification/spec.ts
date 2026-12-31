import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ArabicNumerals, Ability.ProcedureApplicability, Ability.ProcedureExecution,
    Ability.TextualReception, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'numbers-rounding-justification',
    generalLabels: claims,
    compatibility: [requireTargetLabels('explain-an-adequate-rounding-place', claims)]
};

export const NumbersRoundingJustificationViewSchema = {} as const;
export type NumbersRoundingJustificationViewConfig = ConfigFromSchema<typeof NumbersRoundingJustificationViewSchema>;
