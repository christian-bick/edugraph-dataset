import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const families = [[[Area.Sine], 'sine'], [[Area.Cosine], 'cosine'], [[Area.Tangent], 'tangent']] as const;
const relations = [[[Area.FunctionInversion, Area.EquationSolving], 'inverse-equation'],
    [[Area.FunctionInversion, Area.NumericApproximation], 'numerical-value'], [[Area.FunctionDomain, Area.SolutionSet], 'solution-set']] as const;
export const spec: GeneratorSpec = {generatorId: 'trigonometric-model-equations', generalLabels: []};
export const TrigonometricModelEquationsGeneratorSchema = {
    family: [families.map(([labels]) => labels[0]), selectExactLabelSetMap(families), families.map(([labels]) => labels)],
    relation: [[...new Set(relations.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(relations), relations.map(([labels]) => labels)]
} as const;
export type TrigonometricModelEquationsGeneratorConfig = ConfigFromSchema<typeof TrigonometricModelEquationsGeneratorSchema>;
