import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const checkAbilities = [Ability.ProcedureInversion, Ability.CorrectnessEvaluation];

export const spec: ViewSpec = {
    viewId: 'operations-inverse-check',
    generalLabels: [Scope.ArabicNumerals, ...checkAbilities],
    compatibility: [requireTargetLabels('check-a-proposed-answer-with-the-inverse', checkAbilities)]
};

export const OperationsInverseCheckViewSchema = {} as const;
export type OperationsInverseCheckViewConfig = ConfigFromSchema<typeof OperationsInverseCheckViewSchema>;
