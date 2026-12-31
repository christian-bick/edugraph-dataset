import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ArithmeticErrorTracesGenerator} from './generator.ts';
import {ArithmeticErrorTracesGeneratorSchema, spec} from './spec.ts';

const generator = new ArithmeticErrorTracesGenerator();

describe('ArithmeticErrorTracesGenerator spec integration', () => {
    it.each([
        [Area.Addition, 'addition', Scope.NumbersSmaller1000, Scope.TwoDigitSmallestOperand, Scope.NumbersLarger20],
        [Area.Subtraction, 'subtraction', Scope.NumbersSmaller100, Scope.TwoDigitSmallestOperand, Scope.NumbersLarger20],
        [Area.Multiplication, 'multiplication', Scope.NumbersSmaller1000, Scope.SingleDigitSmallestOperand, undefined],
        [Area.Division, 'division', Scope.NumbersSmaller100, Scope.SingleDigitSmallestOperand, undefined]
    ] as const)('selects one repair profile and its numeric evidence for %s', (area, operation, upper, smallest, lower) => {
        const draw = generateWithLabels(generator, [area]);
        expect(draw!.data.operation).toBe(operation);
        const labels = [...spec.generalLabels, ...draw!.labels];
        expect(labels).toEqual(expect.arrayContaining([
            area, upper, smallest, Scope.TwoDigitLargestOperand, Scope.IntegerNumbers, Scope.Base10,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands
        ]));
        if (lower) expect(labels).toContain(lower);
    });

    it('supplies both role types and exact widths for division only', () => {
        const divisionRoles = [Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor];
        expect(generateWithLabels(generator, [Area.Division])!.labels).toEqual(expect.arrayContaining(divisionRoles));
        for (const other of [Area.Addition, Area.Subtraction, Area.Multiplication]) {
            expect(generateWithLabels(generator, [other])!.labels.filter(label => divisionRoles.some(role => role === label))).toEqual([]);
        }
    });

    it('has exactly four operation choices and refuses a conjunction of principal operations', () => {
        const choices = (labels: string[]) => normalizeSchemaChoices(ArithmeticErrorTracesGeneratorSchema, labels, 'generator')[0]!.alternatives;
        expect(choices([])).toHaveLength(4);
        expect(choices([Area.Addition, Area.Subtraction])).toHaveLength(0);
    });
});
