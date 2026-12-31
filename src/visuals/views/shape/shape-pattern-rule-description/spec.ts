import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const ruleDescriptionLabels = [Area.GenerativeRuleRecognition, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'shape-pattern-rule-description',
    generalLabels: ruleDescriptionLabels,
    compatibility: [requireTargetLabels('describe-a-shape-pattern-rule', ruleDescriptionLabels)]
};

export const ShapePatternRuleDescriptionViewSchema = {} as const;
export type ShapePatternRuleDescriptionViewConfig = ConfigFromSchema<typeof ShapePatternRuleDescriptionViewSchema>;
