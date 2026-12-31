import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {AdditiveChangeModelsGenerator} from './generator.ts';
import {AdditiveChangeModelsGeneratorSchema, spec} from './spec.ts';

const generator = new AdditiveChangeModelsGenerator();

describe('additive change labels', () => {
    it.each([
        [Area.Addition, 'addition', Scope.NumbersSmaller10, Scope.SingleDigitLargestOperand],
        [Area.Subtraction, 'subtraction', Scope.NumbersSmaller20, Scope.TwoDigitLargestOperand]
    ] as const)('resolves the operation together with its exact bound and operand widths for %s', (area, operation, range, largest) => {
        const sample = generateWithLabels(generator, [area]);
        expect(sample?.data.operation).toBe(operation);
        expect([...spec.generalLabels, ...sample!.labels]).toEqual(expect.arrayContaining([
            area, range, largest, Scope.SingleDigitSmallestOperand, Scope.IntegerNumbers,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.Base10, Scope.TwoOperands
        ]));
    });

    it('keeps the operation bundles distinct', () => {
        const choices = (labels: string[]) => normalizeSchemaChoices(AdditiveChangeModelsGeneratorSchema, labels, 'generator')[0]!.alternatives;
        expect(choices([])).toHaveLength(2);
        expect(choices([Area.Addition, Area.Subtraction])).toHaveLength(0);
        expect(choices([Area.Addition, Scope.TwoDigitLargestOperand])).toHaveLength(0);
        expect(choices([Area.Subtraction, Scope.NumbersSmaller10])).toHaveLength(0);
    });
});
