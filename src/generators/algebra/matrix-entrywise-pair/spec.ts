import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[Area.VectorComponents], 'column-vector'], [[Area.MatrixConformability], 'matrix']] as const;
const operations = [[[Area.Addition], 'add'], [[Area.Subtraction], 'subtract']] as const;
export const MatrixEntrywisePairGeneratorSchema = {
    profile: [profiles.flatMap<string>(([labels]) => labels), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)],
    operation: [operations.flatMap<string>(([labels]) => labels), selectExactLabelSetMap(operations), operations.map(([labels]) => labels)]
} as const;
export type MatrixEntrywisePairGeneratorConfig = ConfigFromSchema<typeof MatrixEntrywisePairGeneratorSchema>;
export const spec: GeneratorSpec = {generatorId: 'matrix-entrywise-pair', generalLabels: [Area.EntrywiseCombination]};
