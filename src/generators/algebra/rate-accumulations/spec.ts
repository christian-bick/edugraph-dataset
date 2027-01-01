import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.AccumulationFunction, Area.DefiniteIntegral], 'stock'],
    [[Area.DefiniteIntegral], 'meaning'],
    [[Area.AccumulationFunction, Area.FunctionLocalLimitBehavior, Area.FundamentalTheoremOfCalculus], 'theorem']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'rate-accumulations', generalLabels: []};
export const RateAccumulationsGeneratorSchema = {
    task: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type RateAccumulationsGeneratorConfig = ConfigFromSchema<typeof RateAccumulationsGeneratorSchema>;
