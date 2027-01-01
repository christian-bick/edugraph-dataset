import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.FirstDerivativeMonotonicityTest, Area.FunctionMonotonicity], 'monotonicity'],
    [[Area.FirstDerivativeExtremumTest, Area.FunctionCriticalPoints, Area.FunctionExtrema], 'local-extrema'],
    [[Area.ClosedIntervalExtremumMethod, Area.FunctionCriticalPoints, Area.FunctionExtrema], 'closed-extrema']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'derivative-sign-intervals', generalLabels: []};
export const DerivativeSignIntervalsGeneratorSchema = {
    task: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type DerivativeSignIntervalsGeneratorConfig = ConfigFromSchema<typeof DerivativeSignIntervalsGeneratorSchema>;
