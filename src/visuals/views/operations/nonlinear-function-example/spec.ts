import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Ability.ConceptSpecification];
export const spec: ViewSpec = {
    viewId: 'nonlinear-function-example',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('nonlinear-function-example-task', [Area.NumericFunction, Area.AverageRateOfChange, ...capabilities])]
};
export const NonlinearFunctionExampleViewSchema = {} as const;
export type NonlinearFunctionExampleViewConfig = ConfigFromSchema<typeof NonlinearFunctionExampleViewSchema>;
