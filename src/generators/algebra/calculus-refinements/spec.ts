import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.FirstPrinciplesDifferentiation, Area.FunctionLocalLimitBehavior], 'derivative'],
    [[Area.DefiniteIntegral, Area.RiemannSum, Area.SequenceConvergence], 'integral']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'calculus-refinements', generalLabels: []};
export const CalculusRefinementsGeneratorSchema = {
    task: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type CalculusRefinementsGeneratorConfig = ConfigFromSchema<typeof CalculusRefinementsGeneratorSchema>;
