import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {exactResolver, type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const legacyTasks = [Area.PatternGeneration, Area.EmergentFeatureRecognition] as const;
const ruleRecognition = Area.GenerativeRuleRecognition;

const resolvePatternProfile = withLabelChoices(exactResolver((labels: string[]) =>
    labels.includes(ruleRecognition) ? 'varied-recurrence' as const : labels.includes(Area.PatternGeneration)),
{kind: 'target', relation: 'exact', contextLabels: [ruleRecognition]});

export const spec: GeneratorSpec = {
    generatorId: 'shape-patterns',
    compatibility: [{
        id: 'shape-pattern-task',
        dependencies: [...legacyTasks.map(label => ({scope: 'generator' as const, label})),
            {scope: 'target', label: ruleRecognition}],
        predicate: labels => {
            const legacyTask = legacyTasks.some(label => labels.exact('generator', label));
            return labels.exact('target', ruleRecognition) ? !legacyTask : legacyTask;
        }
    }],
    generalLabels: [
        Scope.VisualGeometry
    ]
};

export const ShapePatternsGeneratorSchema = {
    generatesPattern: [
        [Area.PatternGeneration],
        resolvePatternProfile
    ],
    recognizesEmergentFeature: [
        [Area.EmergentFeatureRecognition],
        hasLabel(Area.EmergentFeatureRecognition)
    ]
} as const;

export type ShapePatternsGeneratorConfig = ConfigFromSchema<typeof ShapePatternsGeneratorSchema>;
