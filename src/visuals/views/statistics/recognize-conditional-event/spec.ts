import {Ability, Area, Scope} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {twoStageRepresentation} from '../two-stage-view-profiles.ts';

const claims = [Ability.VisualReception, Ability.ConceptClassification];
export const spec: ViewSpec = {
    viewId: 'recognize-conditional-event',
    generalLabels: claims,
    compatibility: [requireTargetLabels('recognize-conditional-event', [Area.ConditionalProbability, ...claims]),
        rejectTargetLabels('recognize-conditional-event-print', [Scope.StatisticalTool])]
};
export const RecognizeConditionalEventViewSchema = {representation: twoStageRepresentation} as const;
export type RecognizeConditionalEventViewConfig = ConfigFromSchema<typeof RecognizeConditionalEventViewSchema>;
