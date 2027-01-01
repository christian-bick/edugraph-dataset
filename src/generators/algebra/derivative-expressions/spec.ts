import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.ConstantDerivativeIdentity], 'constant'],
    [[Area.PowerDerivativeIdentity], 'power'],
    [[Area.ExponentialDerivativeIdentity], 'exponential'],
    [[Area.TrigonometricDerivativeIdentities, Scope.RadianScale], 'trigonometric'],
    [[Area.DerivativeLinearity], 'linearity'],
    [[Area.ProductRule], 'product'],
    [[Area.ChainRule, Area.FunctionComposition], 'composition']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'derivative-expressions', generalLabels: []};
export const DerivativeExpressionsGeneratorSchema = {
    task: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type DerivativeExpressionsGeneratorConfig = ConfigFromSchema<typeof DerivativeExpressionsGeneratorSchema>;
