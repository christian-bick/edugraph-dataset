import {Area, Scope} from 'edugraph-ts';
import {targetLabelRule} from '../../compatibility-rules.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const naturalScopes = [Scope.LogarithmsBaseE, Scope.PowersOfE];
export const spec: GeneratorSpec = {
    generatorId: 'natural-exponential-inverse-pairs',
    generalLabels: [Area.Logarithm, Area.Exponentiation, Area.FunctionInversion, ...naturalScopes],
    compatibility: [targetLabelRule('explicit-natural-exponential-inverse-pair', [
        Area.FunctionInversion, ...naturalScopes
    ], selected => selected(Area.FunctionInversion) && naturalScopes.every(selected))]
};
export const NaturalExponentialInversePairsGeneratorSchema = {} as const;
export type NaturalExponentialInversePairsGeneratorConfig = ConfigFromSchema<typeof NaturalExponentialInversePairsGeneratorSchema>;
