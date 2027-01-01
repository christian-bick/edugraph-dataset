import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const rules = [[[Area.ArithmeticSequence], 'add'], [[Area.GeometricSequence], 'multiply']] as const;
const choices = rules.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'variable-sequence-seeds', generalLabels: [Area.GeneralizedVariable, Area.PatternGeneration]
};
export const VariableSequenceSeedsGeneratorSchema = {rule: [choices.flat(), selectExactLabelSetMap(rules), choices]} as const;
export type VariableSequenceSeedsGeneratorConfig = ConfigFromSchema<typeof VariableSequenceSeedsGeneratorSchema>;
