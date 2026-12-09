import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'display-scale-choice',
    generalLabels: [Ability.LogicalInference],
    compatibility: [requireTargetLabels('choose-tick-increment', [Scope.StepMagnitude, Ability.LogicalInference])]
};

export const DisplayScaleChoiceViewSchema = {} as const;
export type DisplayScaleChoiceViewConfig = ConfigFromSchema<typeof DisplayScaleChoiceViewSchema>;
