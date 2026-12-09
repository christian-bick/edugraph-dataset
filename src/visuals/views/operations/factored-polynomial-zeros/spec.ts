import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'factored-polynomial-zeros',
    generalLabels: [Ability.LogicalInference],
    compatibility: [requireTargetLabels('factored-polynomial-zeros', [Area.FunctionZeros, Area.PolynomialFactorTheorem])]
};
export const FactoredPolynomialZerosViewSchema = {} as const;
export type FactoredPolynomialZerosViewConfig = ConfigFromSchema<typeof FactoredPolynomialZerosViewSchema>;
