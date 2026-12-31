import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const ruleChoiceLabels = [Area.GenerativeRuleRecognition, Ability.ConceptClassification];

export const spec: ViewSpec = {
    viewId: 'shape-pattern-rule-choice',
    generalLabels: ruleChoiceLabels,
    compatibility: [requireTargetLabels('choose-a-shape-pattern-rule', ruleChoiceLabels)]
};

export const ShapePatternRuleChoiceViewSchema = {} as const;
export type ShapePatternRuleChoiceViewConfig = ConfigFromSchema<typeof ShapePatternRuleChoiceViewSchema>;
