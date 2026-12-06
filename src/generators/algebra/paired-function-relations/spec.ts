import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.NumericFunction, Area.AverageRateOfChange], 'rate'],
    [[Area.NumericFunction, Area.FunctionMonotonicity], 'monotonicity'],
    [[Area.DirectProportionalDependence], 'unit-rate']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'paired-function-relations',
    generalLabels: []
};

export const PairedFunctionRelationsGeneratorSchema = {
    property: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type PairedFunctionRelationsGeneratorConfig = ConfigFromSchema<typeof PairedFunctionRelationsGeneratorSchema>;
