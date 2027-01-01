import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';

const variableTypes = [Area.RandomVariable, Area.DiscreteProbabilityDistribution, Area.ContinuousProbabilityDistribution];
export const spec: GeneratorSpec = {
    generatorId: 'contrasting-random-variables',
    generalLabels: variableTypes,
    compatibility: [targetLabelRule('explicit-contrast-of-random-variable-types', variableTypes, selected => variableTypes.every(selected))]
};
export const ContrastingRandomVariablesGeneratorSchema = {} as const;
export type ContrastingRandomVariablesGeneratorConfig = ConfigFromSchema<typeof ContrastingRandomVariablesGeneratorSchema>;
