import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

const choices = [[Scope.ProbabilityTree, 'tree'], [Scope.TwoWayTable, 'table']] as const;
export const twoStageRepresentation = [choices.map(([label]) => label), selectExactLabelMap(choices), choices.map(([label]) => [label])] as const;

const jointProfiles = [
    [Scope.ProbabilityTree, [Area.MultiplicationProbabilityRule, Area.AdditionProbabilityRule]],
    [Scope.TwoWayTable, [Area.FrequencyDistribution, Area.RelativeFrequency]]
] as const;

export const jointRepresentationRule: ViewCompatibilityRule = {
    id: 'joint-probability-representation',
    dependencies: jointProfiles.flatMap(([label, claims]) => [
        {scope: 'view' as const, label},
        ...claims.map(claim => ({scope: 'generator' as const, label: claim}))
    ]),
    predicate: labels => jointProfiles.some(([label, claims]) =>
        labels.exact('view', label) && claims.every(claim => labels.exact('generator', claim)))
};
