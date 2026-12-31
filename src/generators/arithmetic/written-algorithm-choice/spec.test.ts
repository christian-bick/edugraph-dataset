import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {WrittenAlgorithmChoiceGenerator} from './generator.ts';
import {spec, WrittenAlgorithmChoiceGeneratorSchema} from './spec.ts';

const generator = new WrittenAlgorithmChoiceGenerator();

describe('written algorithm choice spec integration', () => {
    it.each([
        [Area.AdditionStandardAlgorithm, 'addition',
            Scope.MultipleDigitSmallestOperand, Scope.MultipleDigitLargestOperand],
        [Area.SubtractionStandardAlgorithm, 'subtraction',
            Scope.MultipleDigitSmallestOperand, Scope.MultipleDigitLargestOperand],
        [Area.MultiplicationStandardAlgorithm, 'multiplication',
            Scope.TwoDigitSmallestOperand, Scope.FourDigitLargestOperand]
    ] as const)('selects one operation and its exact numeric scope claims for %s', (area, operation, smallest, largest) => {
        const draw = generateWithLabels(generator, [area, Scope.NumbersSmaller1000000]);
        expect(draw!.data.operation).toBe(operation);
        const labels = [...spec.generalLabels, ...draw!.labels];
        expect(labels).toEqual(expect.arrayContaining([
            area, Scope.TwoOperands, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives,
            Scope.NumbersSmaller1000000, Scope.NumbersWithoutZero, smallest, largest
        ]));
        expect(labels).not.toContain(Scope.NumbersWithZero);
    });

    it('admits exactly the three authored operations as different choices', () => {
        const choices = (labels: string[]) => normalizeSchemaChoices(WrittenAlgorithmChoiceGeneratorSchema, labels, 'generator')[0]!.alternatives;
        expect(choices([])).toHaveLength(3);
        expect(choices([Area.AdditionStandardAlgorithm, Area.SubtractionStandardAlgorithm])).toHaveLength(0);
    });
});
