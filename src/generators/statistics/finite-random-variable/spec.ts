import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.RandomVariable, Area.SampleSpace], 'given'],
    [[Area.ProbabilityMassFunction], 'given'],
    [[Area.ExpectedValue], 'given'],
    [[Area.DiscreteProbabilityDistribution, Area.RandomVariableStandardDeviation], 'given-spread'],
    [[Area.ProbabilityMassFunction, Area.ProbabilityModel, Scope.ComputedEvidence], 'theoretical'],
    [[Area.ExpectedValue, Area.ProbabilityModel, Scope.ComputedEvidence], 'theoretical'],
    [[Area.ProbabilityMassFunction, Area.RelativeFrequency, Scope.ObservedDataEvidence], 'empirical'],
    [[Area.ExpectedValue, Area.RelativeFrequency, Scope.ObservedDataEvidence], 'empirical']
] as const;
const labelSets = profiles.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'finite-random-variable',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-random-variable-evidence',
        dependencies: [...claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]), {scope: 'target', label: Scope.GameOfChancePayoff}],
        predicate: context => !context.exact('target', Scope.GameOfChancePayoff)
            && claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const FiniteRandomVariableGeneratorSchema = {
    evidence: [claims, selectExactLabelSetMap(profiles), labelSets]
} as const;
export type FiniteRandomVariableGeneratorConfig = ConfigFromSchema<typeof FiniteRandomVariableGeneratorSchema>;
