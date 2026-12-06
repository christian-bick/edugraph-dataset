import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'circle-formula-recall',
    generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('circle-formula-recall-task', [Area.Circle, Area.Pi, Area.Equation, Ability.Formalization])]
};

export const CircleFormulaRecallViewSchema = {} as const;
export type CircleFormulaRecallViewConfig = ConfigFromSchema<typeof CircleFormulaRecallViewSchema>;
