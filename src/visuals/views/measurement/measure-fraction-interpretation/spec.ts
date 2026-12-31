import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const interpretation = [Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation, Ability.Interpretation];

export const spec: ViewSpec = {
    viewId: 'measure-fraction-interpretation',
    generalLabels: [Area.FractionNotation, ...interpretation],
    compatibility: [requireTargetLabels('measure-fraction-interpretation', interpretation)]
};

export const MeasureFractionInterpretationViewSchema = {} as const;
export type MeasureFractionInterpretationViewConfig = ConfigFromSchema<typeof MeasureFractionInterpretationViewSchema>;
