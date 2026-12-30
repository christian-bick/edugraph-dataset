import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {StandardAlgorithmDecimalDivisionGenerator} from './generator.ts';
import {spec} from './spec.ts';

const mathematics = [Area.DivisionStandardAlgorithm, Scope.DecimalNumbers, Scope.Base10,
    Scope.NumbersWithoutNegatives, Scope.MultipleDigitLargestOperand];

describe('standard decimal division schema', () => {
    it('owns the reviewed mathematical labels', () => expect(spec.generalLabels).toEqual([...mathematics, Scope.TwoOperands, Scope.NumbersWithZero]));
    it('resolves the actual broad Grade 6 target with no magnitude label', () => {
        const problem = generateWithLabels(new StandardAlgorithmDecimalDivisionGenerator(), [
            ...mathematics, Scope.ArabicNumerals, Ability.ProcedureExecution
        ])!;
        expect(problem.data.kind).toBe('decimal-standard-division');
        expect(problem.data.dividend.coefficient).toBeLessThanOrEqual(1000000);
        expect(problem.labels).toContain(problem.data.dividend.scale ? Scope.DecimalDividend : Scope.IntegerDividend);
        expect(problem.labels).toContain(problem.data.divisor.scale ? Scope.DecimalDivisor : Scope.IntegerDivisor);
    });
    it.each([[Scope.NumbersSmaller100000, 100000], [Scope.NumbersSmaller1000000, 1000000]] as const)(
        'resolves real mathematical range %s', (label, bound) => {
            const problem = generateWithLabels(new StandardAlgorithmDecimalDivisionGenerator(), [...mathematics, label])!;
            expect(problem.labels).toContain(label);
            expect(problem.data.normalization.dividend.coefficient / 10 ** problem.data.normalization.dividend.scale).toBeLessThanOrEqual(bound);
        }
    );
    it('does not select the canonical relation from learner Ability', () => {
        setSeed(611);
        const first = generateWithLabels(new StandardAlgorithmDecimalDivisionGenerator(), [...mathematics, Ability.ProcedureExecution]);
        setSeed(611);
        expect(generateWithLabels(new StandardAlgorithmDecimalDivisionGenerator(), [...mathematics, Ability.ProcedureUnderstanding])).toEqual(first);
    });
});
