import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const otherPatternTasks = [Area.PatternGeneration, Area.EmergentFeatureRecognition];

export const spec: ViewSpec = {
    viewId: 'operations-pattern-rule-description',
    generalLabels: [Area.GenerativeRuleRecognition, Ability.TextualArticulation, Scope.ArabicNumerals],
    compatibility: [
        requireTargetLabels('written-pattern-rule', [Area.GenerativeRuleRecognition, Ability.TextualArticulation]),
        {
            id: 'completed-recurrence',
            dependencies: otherPatternTasks.map(label => ({scope: 'generator' as const, label})),
            predicate: labels => otherPatternTasks.every(label => !labels.has('generator', label))
        }
    ]
};

export const OperationsPatternRuleDescriptionViewSchema = {} as const;
export type OperationsPatternRuleDescriptionViewConfig = ConfigFromSchema<typeof OperationsPatternRuleDescriptionViewSchema>;
