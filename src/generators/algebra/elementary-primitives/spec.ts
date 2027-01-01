import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Antidifferentiation], 'family'],
    [[Area.Antidifferentiation, Area.DefiniteIntegral, Area.FundamentalTheoremOfCalculus], 'definite'],
    [[Area.Antidifferentiation, Area.DefiniteIntegral, Area.LogarithmicDerivativeIdentity], 'reciprocal']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'elementary-primitives', generalLabels: []};
export const ElementaryPrimitivesGeneratorSchema = {
    task: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type ElementaryPrimitivesGeneratorConfig = ConfigFromSchema<typeof ElementaryPrimitivesGeneratorSchema>;
