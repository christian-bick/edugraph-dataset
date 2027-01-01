import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'complete-pair-events',
    generalLabels: [Area.DoubleCounting, Area.DivisionCountingPrinciple, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives]
};
export const CompletePairEventsGeneratorSchema = {} as const;
export type CompletePairEventsGeneratorConfig = ConfigFromSchema<typeof CompletePairEventsGeneratorSchema>;
