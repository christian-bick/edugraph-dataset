import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const legacyProfiles = [
    [[Area.RelationSatisfaction, Area.IntersectionRelation], 'correspondence'],
    [[Area.SystemSolving, Area.SystemSubstitution], 'substitution'],
    [[Area.SystemSolving, Area.SystemElimination], 'elimination'],
    [[Area.IntersectionRelation, Area.NumericApproximation], 'estimate'],
    [[], 'inspection'],
    [[Area.AlgebraicModeling, Area.SystemSolving], 'model']
] as const;
const trialLabels = [Area.SystemSolving, Area.RelationSatisfaction, Area.NumericSubstitution] as const;
const comparisonLabels = [Area.SystemSolving] as const;
const profiles = [...legacyProfiles, [trialLabels, 'trials'], [comparisonLabels, 'method-comparison']] as const;
const oldChoices = legacyProfiles.map(([labels]) => labels);
const resolver = selectExactLabelSetMap(profiles);
const resolveProfile = withLabelChoices(resolver, {
    ...resolver.labelChoices,
    kind: 'alternatives',
    restrictions: [
        {whenAll: trialLabels, alternatives: [trialLabels]},
        {whenNone: [Area.SystemSolving], alternatives: oldChoices},
        {whenNone: [Area.NumericSubstitution], alternatives: [...oldChoices, comparisonLabels]},
        {whenNone: [Area.RelationSatisfaction], alternatives: [...oldChoices, comparisonLabels]}
    ]
});
const labels = [...new Set(profiles.flatMap(([profileLabels]) => [...profileLabels]))];

export const spec: GeneratorSpec = {
    generatorId: 'planar-linear-systems',
    generalLabels: [Area.SystemOfEquations, Area.LinearSystemSolutionSet]
};
export const PlanarLinearSystemsGeneratorSchema = {
    profile: [labels, resolveProfile, oldChoices]
} as const;
export type PlanarLinearSystemsGeneratorConfig = ConfigFromSchema<typeof PlanarLinearSystemsGeneratorSchema>;
