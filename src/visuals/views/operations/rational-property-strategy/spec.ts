import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskAbilities = [Ability.ProcedureIdentification, Ability.ProcedureExecution];

export const spec: ViewSpec = {
    viewId: 'rational-property-strategy',
    generalLabels: [...taskAbilities, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('choose-and-use-rational-property', taskAbilities)]
};

export const RationalPropertyStrategyViewSchema = {} as const;
export type RationalPropertyStrategyViewConfig = ConfigFromSchema<typeof RationalPropertyStrategyViewSchema>;
