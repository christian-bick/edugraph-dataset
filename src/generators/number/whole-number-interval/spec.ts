import {Area, Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {WHOLE_NUMBER_INTERVAL_MAXIMUM} from '../../../types/problem-guards/whole-number-interval.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'whole-number-interval',
    generalLabels: [Area.NumerationWithIntegers, Scope.IntegerNumbers, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};

export const wholeNumberIntervalRange = createCanonicalNumericRange(WHOLE_NUMBER_INTERVAL_MAXIMUM);

export const WholeNumberIntervalGeneratorSchema = {
    range: [[Scope.NumbersSmaller1000000], selectExactLabelMap([
        [Scope.NumbersSmaller1000000, wholeNumberIntervalRange]
    ] as const)]
} as const;

export type WholeNumberIntervalGeneratorConfig = ConfigFromSchema<typeof WholeNumberIntervalGeneratorSchema>;
