import {Area, Scope} from 'edugraph-ts';
import {resolveRangeFromLabels} from '../../../lib/ontology.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'ratio-relations',
    // Both ordered quantities are positive integers; the language projection repeats
    // them unchanged and does not normalize the pair to a fractional unit rate.
    generalLabels: [Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation,
        Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};

export const RatioRelationsGeneratorSchema = {
    range: [[Scope.NumbersSmaller20, Scope.NumbersSmaller100], resolveRangeFromLabels]
} as const;

export type RatioRelationsGeneratorConfig = ConfigFromSchema<typeof RatioRelationsGeneratorSchema>;
