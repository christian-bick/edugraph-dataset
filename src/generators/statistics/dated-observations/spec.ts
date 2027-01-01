import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'dated-observations',
    generalLabels: [Area.StatisticalVariable, Scope.NumbersSmaller100]
};

export const DatedObservationsGeneratorSchema = {} as const;
export type DatedObservationsGeneratorConfig = ConfigFromSchema<typeof DatedObservationsGeneratorSchema>;
