import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {arithmeticOperations} from '../helpers.ts';
import {
    allLabels, rangeChoices, rangeLabels, resolveOperation, resolveRange, resolveWidth,
    resolveZero, widthLabels, widths, witnesses, zeros
} from './profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-estimation',
    compatibility: [generatorLabelRule('estimation-canonical-domain', allLabels, selected => {
        const labels = allLabels.filter(selected);
        return witnesses.some(witness => witness.size === labels.length && labels.every(label => witness.has(label)));
    })],
    generalLabels: [Area.IntegerRounding, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.TwoOperands]
};

export const ArithmeticEstimationGeneratorSchema = {
    operation: [arithmeticOperations, resolveOperation, arithmeticOperations.map(label => [label])],
    zeroPresence: [zeros, resolveZero, zeros.map(label => [label])],
    range: [rangeLabels, resolveRange, rangeChoices],
    smallestOperandDigits: [widthLabels, resolveWidth, widthLabels.map(label => [label])],
    largestOperandDigits: widths.field
} as const;

export type ArithmeticEstimationGeneratorConfig = ConfigFromSchema<typeof ArithmeticEstimationGeneratorSchema>;
