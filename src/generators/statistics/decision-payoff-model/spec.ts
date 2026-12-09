import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const decision = [Area.ProbabilisticDecisionAnalysis, Area.NumericOrder];
const profiles = [
    [[Area.ExpectedValue, Scope.GameOfChancePayoff], 'game'],
    [[Area.ExpectedValue, Area.NumericOrder], 'compare'],
    [[...decision, Area.ProbabilityEvent], 'event'],
    [[...decision, Area.ConditionalProbability], 'conditional'],
    [[...decision, Area.AdditionProbabilityRule], 'union'],
    [[...decision, Area.ExpectedValue], 'expected']
] as const;
const labelSets = profiles.map(([labels]) => labels);
export const decisionProfiles = profiles.map(([, profile]) => profile);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'decision-payoff-model',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-decision-evidence',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};

export const DecisionPayoffModelGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(profiles), labelSets]
} as const;
export type DecisionPayoffModelGeneratorConfig = ConfigFromSchema<typeof DecisionPayoffModelGeneratorSchema>;
