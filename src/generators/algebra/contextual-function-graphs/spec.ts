import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.FunctionZeros], 'zero'],
    [[Area.FunctionValueAtZero], 'initial'],
    [[Area.FunctionMonotonicity], 'monotonicity'],
    [[Area.FunctionSign], 'sign'],
    [[Area.FunctionExtrema], 'extremum'],
    [[Area.FunctionSymmetry], 'symmetry'],
    [[Area.FunctionEndBehavior], 'end'],
    [[Area.FunctionPeriodicity], 'period']
] as const;
const labelSets = profiles.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'contextual-function-graphs',
    generalLabels: [Area.NumericFunction],
    compatibility: [{
        id: 'preserve-requested-contextual-feature',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ContextualFunctionGraphsGeneratorSchema = {
    feature: [claims, selectExactLabelSetMap(profiles), labelSets]
} as const;
export type ContextualFunctionGraphsGeneratorConfig = ConfigFromSchema<typeof ContextualFunctionGraphsGeneratorSchema>;
