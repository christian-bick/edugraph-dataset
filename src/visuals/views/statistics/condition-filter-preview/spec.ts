import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {twoStageRepresentation} from '../two-stage-view-profiles.ts';

const claims = [Ability.VisualReception, Ability.ConceptClassification, Scope.StatisticalTool];
export const spec: ViewSpec = {
    viewId: 'condition-filter-preview',
    generalLabels: claims,
    compatibility: [requireTargetLabels('condition-filter-preview', [Area.ConditionalProbability, ...claims])]
};
export const ConditionFilterPreviewViewSchema = {representation: twoStageRepresentation} as const;
export type ConditionFilterPreviewViewConfig = ConfigFromSchema<typeof ConditionFilterPreviewViewSchema>;
