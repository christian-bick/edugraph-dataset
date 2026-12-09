import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'binomial-expansions',
    generalLabels: [Area.BinomialTheorem, Scope.IntegerExponent, Scope.PositiveExponent]
};
export const BinomialExpansionsGeneratorSchema = {} as const;
export type BinomialExpansionsGeneratorConfig = ConfigFromSchema<typeof BinomialExpansionsGeneratorSchema>;
