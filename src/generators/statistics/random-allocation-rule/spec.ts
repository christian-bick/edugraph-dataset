import type {ConfigFromSchema} from '../../../types/schema.ts';
import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';

export const spec: GeneratorSpec = {generatorId: 'random-allocation-rule', generalLabels: [Area.DiscreteUniformDistribution]};
export const RandomAllocationRuleGeneratorSchema = {} as const;
export type RandomAllocationRuleGeneratorConfig = ConfigFromSchema<typeof RandomAllocationRuleGeneratorSchema>;
