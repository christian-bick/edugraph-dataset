import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.DerivativeFunction, Area.FunctionSlope], 'derivative'],
    [[Area.DerivativeFunction, Area.Antidifferentiation], 'primitive']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'function-derivative-graphs', generalLabels: []};
export const FunctionDerivativeGraphsGeneratorSchema = {
    task: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type FunctionDerivativeGraphsGeneratorConfig = ConfigFromSchema<typeof FunctionDerivativeGraphsGeneratorSchema>;
