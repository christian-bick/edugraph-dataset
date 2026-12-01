import {Ability, Scope} from 'edugraph-ts';
import {DISTANCE_SCALE_LABELS, resolveDistanceScale} from '../../../../lib/ontology.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';

export const spec: ViewSpec = {
    viewId: 'measure-length-estimate',
    // This view owns the unit-specific estimate table. Every reference uses a
    // positive whole-number estimate; the question's reference unit is also 1.
    generalLabels: [Ability.ProcedureExecution, Scope.IntegerNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};
export const MeasureLengthEstimateViewSchema = {
    scale: [DISTANCE_SCALE_LABELS, resolveDistanceScale]
} as const;
export type MeasureLengthEstimateViewConfig = ConfigFromSchema<typeof MeasureLengthEstimateViewSchema>;
