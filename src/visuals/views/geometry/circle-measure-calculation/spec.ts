import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'circle-measure-calculation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('circle-measure-calculation-task', [Area.Circle, Area.Pi, Area.Equation, Ability.ProcedureExecution])]
};

export const CircleMeasureCalculationViewSchema = {} as const;
export type CircleMeasureCalculationViewConfig = ConfigFromSchema<typeof CircleMeasureCalculationViewSchema>;
