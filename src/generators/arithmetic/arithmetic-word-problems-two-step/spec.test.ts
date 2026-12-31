import {ArithmeticWordProblemsInterpretedRemainderGenerator} from '../arithmetic-word-problems-interpreted-remainder/generator.ts';
import {spec as remainderGeneratorSpec} from '../arithmetic-word-problems-interpreted-remainder/spec.ts';
import {ArithmeticWordProblemsRoundingGenerator} from '../arithmetic-word-problems-rounding/generator.ts';
import {spec as roundingGeneratorSpec} from '../arithmetic-word-problems-rounding/spec.ts';
import {ArithmeticWordProblemsLetterEquationGenerator} from '../arithmetic-word-problems-letter-equation/generator.ts';
import {spec as equationGeneratorSpec} from '../arithmetic-word-problems-letter-equation/spec.ts';
import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {twoStepDomain} from './domain.ts';
import {ArithmeticWordProblemsTwoStepGenerator} from './generator.ts';
import {spec, ArithmeticWordProblemsTwoStepGeneratorSchema as schema} from './spec.ts';

const operationCases = [
    {labels: [Area.Addition], operations: ['addition', 'addition']},
    {labels: [Area.Subtraction], operations: ['subtraction', 'subtraction']},
    {labels: [Area.Multiplication], operations: ['multiplication', 'multiplication']},
    {labels: [Area.Division], operations: ['division', 'division']},
    {labels: [Area.Addition, Area.Subtraction], operations: ['addition', 'subtraction']},
    {labels: [Area.Addition, Area.Multiplication], operations: ['multiplication', 'addition']},
    {labels: [Area.Addition, Area.Division], operations: ['division', 'addition']},
    {labels: [Area.Subtraction, Area.Multiplication], operations: ['multiplication', 'subtraction']},
    {labels: [Area.Subtraction, Area.Division], operations: ['division', 'subtraction']},
    {labels: [Area.Multiplication, Area.Division], operations: ['multiplication', 'division']}
] as const;

describe('ArithmeticWordProblemsTwoStepGenerator spec integration', () => {
    const equationGenerator = new ArithmeticWordProblemsLetterEquationGenerator();
    const roundingGenerator = new ArithmeticWordProblemsRoundingGenerator();
    const remainderGenerator = new ArithmeticWordProblemsInterpretedRemainderGenerator();
    const generator = new ArithmeticWordProblemsTwoStepGenerator();

    it('keeps direct and planned canonical bands equivalent for every feasible operation context', () => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        let feasible = 0;
        for (const context of operationCases) for (const labels of schema.range[2]) {
            const range = resolveCanonicalRangeFromLabels(labels)!;
            const target = [...context.labels, ...labels];
            if (!twoStepDomain(context.operations, range).count) {
                expect(() => extractConfig(schema, target)).toThrow();
                continue;
            }
            const direct = extractConfig(schema, target);
            const bindings = Object.fromEntries(normalizeSchemaChoices(schema, target, 'generator')
                .map(field => [field.field, field.alternatives[0]!.labels]));
            bindings.range = labels;
            bindings.smallestOperandDigits = direct.resolvedLabels.filter(label => schema.smallestOperandDigits[0].includes(label as never));
            bindings.operandWidths = direct.resolvedLabels.filter(label => schema.operandWidths[0].includes(label));
            const planned = resolveSchemaChoices(schema, target, bindings);
            expect(planned.config).toEqual(direct.config);
            expect(new Set(planned.resolvedLabels)).toEqual(new Set(direct.resolvedLabels));
            feasible++;
        }
        expect(feasible).toBe(62);
    });

    it.each([[Scope.SingleDigitSmallestOperand, 1], [Scope.TwoDigitSmallestOperand, 2]] as const)(
        'resolves %s from the three primitive operands, independently of calculated values', (label, digits) => {
            expect(spec.generalLabels).toContain(Scope.ThreeOperands);
            for (let seed = 0; seed < 16; seed++) {
                setSeed(seed);
                const problem = generateWithLabels(new ArithmeticWordProblemsTwoStepGenerator(), [Area.Addition, Scope.NumbersSmaller100, label])!;
                const data = problem.data;
                expect(problem.labels).toContain(label);
                expect(String(Math.min(...[data.num1, data.num2, data.num3])).length).toBe(digits);
            }
        }
    );

    it('claims both distinct dividend widths on repeated division and no role widths without division', () => {
        const requested = [Area.Division, Scope.NumbersSmaller100, Scope.SingleDigitDividend, Scope.TwoDigitDividend];
        const problem = generateWithLabels(generator, requested)!;
        const {num1, num2} = problem.data;
        expect(num1).toBeGreaterThanOrEqual(10);
        expect(num1 / num2).toBeLessThan(10);
        expect(problem.labels).toEqual(expect.arrayContaining([...requested, Scope.IntegerDividend, Scope.IntegerDivisor]));
        const sum = generateWithLabels(generator, [Area.Addition, Scope.NumbersSmaller100])!;
        expect(sum.labels.filter(label => /Dividend|Divisor/.test(label))).toEqual([]);
    });

    it('distinguishes a three-digit intermediate dividend from two-digit primitive operands', () => {
        const problem = generateWithLabels(generator, [Area.Multiplication, Area.Division, Scope.NumbersSmaller100,
            Scope.TwoDigitLargestOperand, Scope.ThreeDigitDividend])!;
        const {num1, num2, num3} = problem.data;
        expect(num1 * num2).toBe(100);
        expect(Math.max(num1, num2, num3)).toBeLessThan(100);
        expect(problem.labels).toEqual(expect.arrayContaining([Scope.ThreeDigitDividend, Scope.TwoDigitLargestOperand]));
    });

    it('declares invariant multi-step and sign constraints', () => {
        expect(spec.generalLabels).toEqual(expect.arrayContaining([
            Scope.MultiStep,
            Scope.MultiLevelComposition,
            Scope.NumbersWithoutNegatives,
            Scope.NumbersWithoutZero
        ]));
        expect(JSON.stringify(spec)).not.toContain('Ability.');
    });

    it('preserves the legacy task while resolving all reviewed operation groups', () => {
        for (const entry of operationCases) {
            const stub = generateWithLabels(generator, [
                ...entry.labels,
                Scope.NumbersSmaller100,
                Scope.NumbersWithoutNegatives,
                Scope.NumbersWithoutZero
            ]);
            expect(stub).not.toBeNull();
            expect(stub!.data.kind).toBe('two-step');
            if (stub!.data.kind !== 'two-step') throw new Error('Expected legacy payload.');
            expect(stub!.data.operations).toEqual(entry.operations);
            expect(stub!.labels).toEqual(expect.arrayContaining([...entry.labels]));
        }
    });

    it('resolves the interpreted-remainder labels into their dedicated task', () => {
        const stub = generateWithLabels(remainderGenerator, [
            Area.Division,
            Area.ImperfectDivisibility,
            Area.Modulo,
            Scope.MultiStep,
            Ability.ResultInterpretation
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.kind).toBe('interpreted-remainder');
        expect([...remainderGeneratorSpec.generalLabels, ...stub!.labels]).toEqual(expect.arrayContaining([
            Area.Division,
            Area.ImperfectDivisibility,
            Area.Modulo
        ]));
        expect([...remainderGeneratorSpec.generalLabels, ...stub!.labels]).not.toContain(Ability.ResultInterpretation);
    });

    it('resolves equation-labelled targets across all ten operation groups', () => {
        for (const entry of operationCases) {
            const stub = generateWithLabels(equationGenerator, [
                ...entry.labels,
                Area.Equation,
                Scope.NumbersSmaller1000000,
                Ability.Formalization
            ]);
            expect(stub).not.toBeNull();
            expect(stub!.data.kind).toBe('letter-equation');
            if (stub!.data.kind !== 'letter-equation') throw new Error('Expected equation payload.');
            expect(stub!.data.operations).toEqual(entry.operations);
            expect([...equationGeneratorSpec.generalLabels, ...stub!.labels]).toEqual(expect.arrayContaining([...entry.labels, Area.Equation]));
            expect([...equationGeneratorSpec.generalLabels, ...stub!.labels]).not.toContain(Ability.Formalization);
        }
    });

    it('resolves integer rounding into canonical rounding relations', () => {
        for (const operation of [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division]) {
            const stub = generateWithLabels(roundingGenerator, [
                operation,
                Area.IntegerRounding,
                Scope.NumbersSmaller1000000,
                Ability.PlausibilityEvaluation,
                Ability.ProcedureUnderstanding
            ]);
            expect(stub).not.toBeNull();
            expect(stub!.data.kind).toBe('rounding');
            expect([...roundingGeneratorSpec.generalLabels, ...stub!.labels]).toEqual(expect.arrayContaining([
                operation,
                Area.IntegerRounding
            ]));
            expect([...roundingGeneratorSpec.generalLabels, ...stub!.labels]).not.toContain(Ability.PlausibilityEvaluation);
            expect([...roundingGeneratorSpec.generalLabels, ...stub!.labels]).not.toContain(Ability.ProcedureUnderstanding);
        }
    });
});
