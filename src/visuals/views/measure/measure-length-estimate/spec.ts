import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {estimateScaleChoices, estimateScaleLabels, resolveEstimateScale} from './scale-profile.ts';

export const spec: ViewSpec = {
    viewId: 'measure-length-estimate',
    // This view owns the unit-specific estimate table. Every reference uses a
    // positive whole-number estimate; the question's reference unit is also 1.
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, Ability.ProcedureExecution, Scope.IntegerNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero],
    // Estimating a familiar object's length does not demonstrate exact unit iteration.
    compatibility: [requireTargetLabels('length-estimation-task', [Area.Estimation])]
};
export const MeasureLengthEstimateViewSchema = {
    scale: [estimateScaleLabels, resolveEstimateScale, estimateScaleChoices]
} as const;
export type MeasureLengthEstimateViewConfig = ConfigFromSchema<typeof MeasureLengthEstimateViewSchema>;
