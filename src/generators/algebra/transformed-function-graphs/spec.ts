import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {generatorId: 'transformed-function-graphs', generalLabels: [Area.FunctionTransformation]};
export const TransformedFunctionGraphsGeneratorSchema = {} as const;
export type TransformedFunctionGraphsGeneratorConfig = ConfigFromSchema<typeof TransformedFunctionGraphsGeneratorSchema>;
