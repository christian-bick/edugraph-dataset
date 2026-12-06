import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'circle-area-circumference-derivation',
    generalLabels: [Ability.ProcedureDerivation],
    compatibility: [requireTargetLabels('circle-area-circumference-derivation-task', [Area.Circle, Area.Pi, Area.Equation, Ability.ProcedureDerivation, Area.AreaCalculation, Area.CircumferenceCalculation])]
};

export const CircleAreaCircumferenceDerivationViewSchema = {} as const;
export type CircleAreaCircumferenceDerivationViewConfig = ConfigFromSchema<typeof CircleAreaCircumferenceDerivationViewSchema>;
