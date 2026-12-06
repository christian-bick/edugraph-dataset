import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scale-drawing-calculation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('calculate-actual-scale-drawing-measure', [
        Area.SimilarityRelation, Area.ProportionalScaling, Ability.ProcedureExecution
    ])]
};

export const ScaleDrawingCalculationViewSchema = {} as const;
export type ScaleDrawingCalculationViewConfig = ConfigFromSchema<typeof ScaleDrawingCalculationViewSchema>;
