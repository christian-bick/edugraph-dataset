import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {generatorId: 'matrix-scalar-multiple', generalLabels: [Area.ScalarMatrixMultiplication]};
export const MatrixScalarMultipleGeneratorSchema = {} as const;
export type MatrixScalarMultipleGeneratorConfig = ConfigFromSchema<typeof MatrixScalarMultipleGeneratorSchema>;
