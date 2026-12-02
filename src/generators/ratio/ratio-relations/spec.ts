import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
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
    // Ordinary source bounds: an unspecified request keeps the existing 1..99
    // native domain. These are domain guarantees, not per-draw canonical bands.
    range: [[Scope.NumbersSmaller20, Scope.NumbersSmaller100], selectExactLabelMap<
        readonly (readonly [string, {min: number; max: number}])[]
    >([
        [Scope.NumbersSmaller20, {min: 0, max: 20}],
        [Scope.NumbersSmaller100, {min: 0, max: 100}]
    ]), [[Scope.NumbersSmaller100]]]
} as const;

export type RatioRelationsGeneratorConfig = ConfigFromSchema<typeof RatioRelationsGeneratorSchema>;
