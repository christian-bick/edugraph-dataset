import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const operations = [Area.AlgebraicExpressionAddition, Area.AlgebraicExpressionSubtraction, Area.AlgebraicExpressionMultiplication];
export const spec: ViewSpec = {
    viewId: 'polynomial-operation-calculation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('calculate-a-polynomial', [Area.PolynomialExpressionDependence]),
        {id: 'requested-polynomial-operation', dependencies: operations.map(label => ({scope: 'target' as const, label})),
            predicate: labels => operations.some(label => labels.has('target', label))}
    ]
};
export const PolynomialOperationCalculationViewSchema = {} as const;
export type PolynomialOperationCalculationViewConfig = ConfigFromSchema<typeof PolynomialOperationCalculationViewSchema>;
