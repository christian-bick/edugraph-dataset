import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'square-matrix-invertibility', generalLabels: [Area.MatrixDeterminant, Area.MatrixInverse]
};
export const SquareMatrixInvertibilityGeneratorSchema = {} as const;
export type SquareMatrixInvertibilityGeneratorConfig = ConfigFromSchema<typeof SquareMatrixInvertibilityGeneratorSchema>;
