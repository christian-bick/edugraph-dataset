import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'multistep-ratio-relations',
    generalLabels: [
        Area.ProportionalScaling, Area.RatioEquivalence, Scope.RationalNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller10, Scope.MultiStep
    ]
};

export const MultistepRatioRelationsGeneratorSchema = {} as const;
export type MultistepRatioRelationsGeneratorConfig = ConfigFromSchema<typeof MultistepRatioRelationsGeneratorSchema>;
