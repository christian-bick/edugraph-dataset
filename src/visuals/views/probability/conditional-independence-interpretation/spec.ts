import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'conditional-independence-interpretation',
    generalLabels: [Ability.Interpretation],
    compatibility: [
        requireTargetLabels('conditional-independence-interpretation', [Area.EventIndependence, Area.ConditionalProbability, Ability.Interpretation])
    ]
};
export const ConditionalIndependenceInterpretationViewSchema = {} as const;
export type ConditionalIndependenceInterpretationViewConfig = ConfigFromSchema<typeof ConditionalIndependenceInterpretationViewSchema>;
