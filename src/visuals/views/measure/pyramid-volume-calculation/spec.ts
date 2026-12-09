import {Ability, Area} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'pyramid-volume-calculation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('pyramid-volume-calculation', [Area.Pyramid, Area.VolumeCalculation, Ability.ProcedureExecution])]
};
export const PyramidVolumeCalculationViewSchema = {story: [[Ability.TextualReception], hasLabel(Ability.TextualReception)]} as const;
export type PyramidVolumeCalculationViewConfig = ConfigFromSchema<typeof PyramidVolumeCalculationViewSchema>;
