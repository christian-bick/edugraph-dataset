import {Area, Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {StandardMultiplicationRange} from './domain.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'standard-algorithm-multiplication',
    generalLabels: [
        Area.MultiplicationStandardAlgorithm,
        Scope.TwoOperands,
        Scope.IntegerNumbers,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        // Every aligned-row sum includes a genuine shifted-zero addend.
        Scope.NumbersWithZero
    ]
};

// Each product band has equal mass. Conditional weights sum the native pair
// probabilities after requiring both multiplication and addition carries.
const bands = [
    [1000, Scope.NumbersSmaller1000, [[2, 2, 3321000]]],
    [10000, Scope.NumbersSmaller10000, [[2, 2, 32400000], [2, 3, 17984000]]],
    [100000, Scope.NumbersSmaller100000, [[2, 3, 134248100], [2, 4, 8090820], [3, 3, 24188850]]],
    [1000000, Scope.NumbersSmaller1000000, [[2, 4, 46908000], [3, 3, 132874410], [3, 4, 31047966]]],
    [10000000, Scope.NumbersSmaller10000000, [[3, 4, 151928854]]]
] as const;
const smallest = {2: Scope.TwoDigitSmallestOperand, 3: Scope.ThreeDigitSmallestOperand};
const largest = {2: Scope.TwoDigitLargestOperand, 3: Scope.ThreeDigitLargestOperand, 4: Scope.FourDigitLargestOperand};
const profiles = bands.flatMap(([upper, label, groups]) => {
    const total = groups.reduce<number>((sum, [, , mass]) => sum + mass, 0);
    return groups.map(([small, large, mass]) => {
        const range: StandardMultiplicationRange = {...createCanonicalNumericRange(upper), widths: [small, large]};
        return [[label, smallest[small], largest[large]], range, mass / total] as const;
    });
});

export const StandardAlgorithmMultiplicationGeneratorSchema = {
    range: [[...new Set(profiles.flatMap(([labels]) => labels))], selectWeightedLabelSetMap(profiles),
        profiles.map(([labels]) => labels)]
} as const;
export type StandardAlgorithmMultiplicationGeneratorConfig = ConfigFromSchema<
    typeof StandardAlgorithmMultiplicationGeneratorSchema
>;
