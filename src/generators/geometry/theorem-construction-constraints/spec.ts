import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.PythagoreanTheorem, Area.RightTriangle], 'pythagoras'],
    [[Area.SimilarityRelation, Area.Triangle], 'similarity']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'theorem-construction-constraints',
    generalLabels: [Scope.CentimeterScale, Scope.TwoDimensional]
};

export const TheoremConstructionConstraintsGeneratorSchema = {
    theorem: [choices.flat(), selectExactLabelSetMap(profiles), choices]
} as const;
export type TheoremConstructionConstraintsGeneratorConfig = ConfigFromSchema<typeof TheoremConstructionConstraintsGeneratorSchema>;
