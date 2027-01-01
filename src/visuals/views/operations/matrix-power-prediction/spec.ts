import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Area.MatrixNotation, Ability.ProcedureExecution, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'matrix-power-prediction',
    generalLabels,
    compatibility: [requireTargetLabels('matrix-power-prediction', [
        Area.RowColumnProduct, Area.Iteration, Area.MarkovTransitionMatrix, Area.MarkovStateDistribution, ...generalLabels
    ])]
};
export const MatrixPowerPredictionViewSchema = {} as const;
export type MatrixPowerPredictionViewConfig = ConfigFromSchema<typeof MatrixPowerPredictionViewSchema>;
