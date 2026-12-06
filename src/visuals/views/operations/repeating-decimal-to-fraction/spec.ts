import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'repeating-decimal-to-fraction',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('convert-exact-decimal-to-fraction', [
        Area.DecimalEquivalence, Area.RationalNumberCharacterization, Scope.RationalNumbers, Ability.ProcedureExecution
    ])]
};

export const RepeatingDecimalToFractionViewSchema = {} as const;
export type RepeatingDecimalToFractionViewConfig = ConfigFromSchema<typeof RepeatingDecimalToFractionViewSchema>;
