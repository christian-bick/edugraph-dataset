import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Subtraction, Scope.IntegerNumbers, Scope.NumbersWithNegatives], 'subtraction'],
    [[Area.Division, Scope.RationalNumbers, Scope.IntegerDividend, Scope.IntegerDivisor, Scope.FractionQuotient], 'division']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'number-system-boundaries', generalLabels: [Area.OperationClosure, Area.NumberSystemRelations]
};

export const NumberSystemBoundariesGeneratorSchema = {
    operation: [choices.flat(), selectExactLabelSetMap(profiles), choices]
} as const;
export type NumberSystemBoundariesGeneratorConfig = ConfigFromSchema<typeof NumberSystemBoundariesGeneratorSchema>;
