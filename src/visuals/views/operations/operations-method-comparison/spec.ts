import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const comparisonAbilities = [Ability.ProcedureApplicability, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'operations-method-comparison',
    generalLabels: [Scope.ArabicNumerals, ...comparisonAbilities],
    compatibility: [requireTargetLabels('explain-and-choose-method', comparisonAbilities)]
};

export const OperationsMethodComparisonViewSchema = {} as const;
export type OperationsMethodComparisonViewConfig = ConfigFromSchema<typeof OperationsMethodComparisonViewSchema>;
