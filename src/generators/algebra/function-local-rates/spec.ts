import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.FunctionSlope, Area.InstantaneousRateOfChange], 'tangent'],
    [[Area.Differentiation, Area.InstantaneousRateOfChange], 'instantaneous'],
    [[Area.InstantaneousRateOfChange], 'instantaneous-meaning'],
    [[Area.DerivativeFunction, Area.Differentiation], 'rate-rule'],
    [[Area.DerivativeFunction, Area.FunctionSign], 'rate-behavior'],
    [[Area.InstantaneousRateOfChange, Area.LinearApproximation], 'linearization']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'function-local-rates', generalLabels: []};
export const FunctionLocalRatesGeneratorSchema = {
    task: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type FunctionLocalRatesGeneratorConfig = ConfigFromSchema<typeof FunctionLocalRatesGeneratorSchema>;
