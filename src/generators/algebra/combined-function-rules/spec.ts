import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[Area.FunctionArithmetic], 'arithmetic'], [[Area.FunctionComposition], 'composition']] as const;
export const spec: GeneratorSpec = {generatorId: 'combined-function-rules', generalLabels: []};
export const CombinedFunctionRulesGeneratorSchema = {
    profile: [profiles.flatMap<string>(([labels]) => labels), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type CombinedFunctionRulesGeneratorConfig = ConfigFromSchema<typeof CombinedFunctionRulesGeneratorSchema>;
