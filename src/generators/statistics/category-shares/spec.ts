import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'category-shares',
    generalLabels: [Area.RelativeFrequency, Scope.IntegerNumbers, Scope.NumbersWithoutZero]
};

export const CategorySharesGeneratorSchema = {} as const;
export type CategorySharesGeneratorConfig = ConfigFromSchema<typeof CategorySharesGeneratorSchema>;
