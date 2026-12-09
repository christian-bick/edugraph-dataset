import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[Area.AdjacencyMatrix], 'network'], [[], 'records']] as const;
export const MatrixIndexedDataGeneratorSchema = {
    profile: [[Area.AdjacencyMatrix], selectExactLabelSetMap(profiles), [[]]]
} as const;
export type MatrixIndexedDataGeneratorConfig = ConfigFromSchema<typeof MatrixIndexedDataGeneratorSchema>;
export const spec: GeneratorSpec = {generatorId: 'matrix-indexed-data', generalLabels: [Area.MatrixStructure, Area.MatrixNotation]};
