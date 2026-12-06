import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'circle-measure-inversion',
    generalLabels: [Ability.ProcedureInversion],
    compatibility: [requireTargetLabels('circle-measure-inversion-task', [Area.Circle, Area.Pi, Area.Equation, Ability.ProcedureInversion])]
};

export const CircleMeasureInversionViewSchema = {} as const;
export type CircleMeasureInversionViewConfig = ConfigFromSchema<typeof CircleMeasureInversionViewSchema>;
