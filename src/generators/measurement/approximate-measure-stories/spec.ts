import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'approximate-measure-stories',
    generalLabels: [Area.NumericApproximation, Scope.ProvidedMeasurement, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller100, Scope.Base10, Scope.TwoOperands, Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand]
};

const operations = [[Area.Addition, 'addition'], [Area.Subtraction, 'subtraction']] as const;
const units = [[Scope.MeterScale, 'metre'], [Scope.KilogramScale, 'kilogram'], [Scope.MinuteIntervals, 'minute']] as const;

export const ApproximateMeasureStoriesGeneratorSchema = {
    operation: [operations.map(([label]) => label), selectExactLabelMap(operations)],
    unit: [units.map(([label]) => label), selectExactLabelMap(units)]
} as const;

export type ApproximateMeasureStoriesGeneratorConfig = ConfigFromSchema<typeof ApproximateMeasureStoriesGeneratorSchema>;
