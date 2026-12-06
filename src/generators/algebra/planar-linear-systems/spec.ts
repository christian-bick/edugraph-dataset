import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.RelationSatisfaction, Area.IntersectionRelation], 'correspondence'],
    [[Area.SystemSolving, Area.SystemSubstitution], 'substitution'],
    [[Area.SystemSolving, Area.SystemElimination], 'elimination'],
    [[Area.IntersectionRelation, Area.NumericApproximation], 'estimate'],
    [[], 'inspection'],
    [[Area.AlgebraicModeling, Area.SystemSolving], 'model']
] as const;
const labels = [...new Set(profiles.flatMap(([profileLabels]) => [...profileLabels]))];

export const spec: GeneratorSpec = {
    generatorId: 'planar-linear-systems',
    generalLabels: [Area.SystemOfEquations, Area.LinearSystemSolutionSet]
};
export const PlanarLinearSystemsGeneratorSchema = {
    profile: [labels, selectExactLabelSetMap(profiles), profiles.map(([profileLabels]) => profileLabels)]
} as const;
export type PlanarLinearSystemsGeneratorConfig = ConfigFromSchema<typeof PlanarLinearSystemsGeneratorSchema>;
