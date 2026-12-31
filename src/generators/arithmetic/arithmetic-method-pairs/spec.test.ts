import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {ArithmeticMethodPairsGenerator} from './generator.ts';
import {arithmeticMethodProfiles, spec} from './spec.ts';

const generator = new ArithmeticMethodPairsGenerator();

describe('arithmetic-method-pairs capabilities', () => {
    it('declares invariant whole binary calculations independently of the learner action', () => {
        expect(spec.generalLabels).toEqual([
            Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands
        ]);
        expect(arithmeticMethodProfiles.map(([labels]) => labels[0])).toEqual([
            Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division
        ]);
    });

    it.each(arithmeticMethodProfiles)('resolves %j to one exact operation profile', (labels, operation) => {
        const result = generateWithLabels(generator, [...spec.generalLabels!, labels[0]], spec);
        expect(result?.data.operation).toBe(operation);
        expect(result?.labels).toEqual(expect.arrayContaining([...labels]));
        const operands = result!.data.operands;
        expect(result?.labels).toEqual(expect.arrayContaining(operandWidthLabels(operands)));
        for (const role of [Scope.IntegerDivisor, Scope.IntegerDividend, Scope.TwoDigitDivisor, Scope.ThreeDigitDividend]) {
            expect(result?.labels.includes(role)).toBe(operation === 'division');
        }
    });
});
