import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.MatrixConformability], 'composition'],
    [[Area.MatrixInverse], 'reversal']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'staged-matrix-processes',
    generalLabels: [Area.AlgebraicModeling, Area.RowColumnProduct]
};
export const StagedMatrixProcessesGeneratorSchema = {
    profile: [[Area.MatrixConformability, Area.MatrixInverse], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type StagedMatrixProcessesGeneratorConfig = ConfigFromSchema<typeof StagedMatrixProcessesGeneratorSchema>;
