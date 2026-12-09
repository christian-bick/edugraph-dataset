import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'linear-correlation-interpretation', generalLabels: [Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('interpret-pearson-coefficient', [Area.PearsonCorrelation, Ability.ResultInterpretation])]};
export const LinearCorrelationInterpretationViewSchema = {} as const;
export type LinearCorrelationInterpretationViewConfig = ConfigFromSchema<typeof LinearCorrelationInterpretationViewSchema>;
