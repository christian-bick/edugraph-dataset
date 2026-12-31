import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const roundingAbilities = [Ability.TextualReception, Ability.ProcedureApplicability, Ability.ProcedureExecution];

export const spec: ViewSpec = {
    viewId: 'operations-rounding-choice',
    generalLabels: [Scope.ArabicNumerals, ...roundingAbilities],
    compatibility: [requireTargetLabels('choose-the-coarsest-adequate-rounding-place', roundingAbilities)]
};

export const OperationsRoundingChoiceViewSchema = {} as const;
export type OperationsRoundingChoiceViewConfig = ConfigFromSchema<typeof OperationsRoundingChoiceViewSchema>;
