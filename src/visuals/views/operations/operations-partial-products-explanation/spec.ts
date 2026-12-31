import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const partitionWidths = [
    Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand, Scope.FourDigitLargestOperand
] as const;

export const spec: ViewSpec = {
    viewId: 'operations-partial-products-explanation',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureUnderstanding, Ability.TextualArticulation],
    compatibility: [
        requireTargetLabels('written-partial-products-explanation', [Ability.TextualArticulation]),
        {
            id: 'partial-products-include-a-partition',
            dependencies: partitionWidths.map(label => ({scope: 'generator' as const, label})),
            predicate: labels => partitionWidths.some(label => labels.exact('generator', label))
        }
    ]
};

export const OperationsPartialProductsExplanationViewSchema = {} as const;
export type OperationsPartialProductsExplanationViewConfig = ConfigFromSchema<
    typeof OperationsPartialProductsExplanationViewSchema
>;
