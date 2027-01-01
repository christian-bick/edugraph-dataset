import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Area.MatrixNotation, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'limiting-matrix-interpretation',
    generalLabels,
    compatibility: [requireTargetLabels('limiting-matrix-interpretation', [
        Area.MarkovTransitionMatrix, Area.MatrixStructure, Area.SequenceConvergence, ...generalLabels
    ])]
};
export const LimitingMatrixInterpretationViewSchema = {} as const;
export type LimitingMatrixInterpretationViewConfig = ConfigFromSchema<typeof LimitingMatrixInterpretationViewSchema>;
