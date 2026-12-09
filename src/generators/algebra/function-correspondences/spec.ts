import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.NumericFunction], 'classify'],
    [[Area.NumericFunction, Area.OrderedCoordinatePair], 'coordinates'],
    [[Area.NumericFunction, Area.FunctionDomain, Area.FunctionRange], 'domain-range']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'function-correspondences',
    generalLabels: []
};

export const FunctionCorrespondencesGeneratorSchema = {
    correspondence: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type FunctionCorrespondencesGeneratorConfig = ConfigFromSchema<typeof FunctionCorrespondencesGeneratorSchema>;
