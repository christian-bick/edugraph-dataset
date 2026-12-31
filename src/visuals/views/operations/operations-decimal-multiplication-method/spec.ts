import {Ability, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'operations-decimal-multiplication-method',
    generalLabels: [
        Scope.ArabicNumerals,
        Scope.VisualNumbers,
        Scope.AreaModel,
        // The required place-value explanation derives one cell as 1/100 × 1/100.
        Scope.UnitFractions,
        Scope.CommonDenominator,
        Scope.CommonNumerator,
        Ability.ProcedureExecution,
        Ability.ProcedureUnderstanding,
        Ability.TextualArticulation,
        Scope.NumbersWithZero
    ],
    // The original factors are decimal numerals. The fractional cell proof is supporting work.
    compatibility: [{
        id: 'decimal-area-model-original-factors',
        dependencies: [Scope.FractionNumbers, Scope.UnitFractions, Scope.RelatedFractions, Scope.CommonDenominator, Scope.CommonNumerator]
            .map(label => ({scope: 'target' as const, label})),
        predicate: labels => ![Scope.FractionNumbers, Scope.UnitFractions, Scope.RelatedFractions, Scope.CommonDenominator, Scope.CommonNumerator]
            .some(label => labels.exact('target', label))
    }]
};

export const OperationsDecimalMultiplicationMethodViewSchema = {} as const;
export type OperationsDecimalMultiplicationMethodViewConfig = ConfigFromSchema<
    typeof OperationsDecimalMultiplicationMethodViewSchema
>;
