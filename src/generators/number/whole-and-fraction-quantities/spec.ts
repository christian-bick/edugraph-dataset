import {Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'whole-and-fraction-quantities',
    generalLabels: [Scope.IntegerNumbers, Scope.ProperFractions, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller10, Scope.Base10]
};

export const WholeAndFractionQuantitiesGeneratorSchema = {} as const;
export type WholeAndFractionQuantitiesGeneratorConfig = ConfigFromSchema<typeof WholeAndFractionQuantitiesGeneratorSchema>;
