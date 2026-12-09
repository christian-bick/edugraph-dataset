import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ContextFunctionCalculationStepsProblem} from '../../../../types/problems.ts';
import {quadraticRationalContext} from '../../../../types/problem-guards/quadratic-rational-context.ts';
import type {NonlinearQuantityContext} from '../../../../types/quadratic-rational-context-problems.ts';
import {covariationFixture} from '../algebra-covariation-fixtures.ts';
import {exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {ContextFunctionCalculationSteps} from './view.tsx';

const render = (data: ContextFunctionCalculationStepsProblem, isSolutionView: boolean) => renderToStaticMarkup(<ContextFunctionCalculationSteps payload={{
    viewId: 'context-function-calculation-steps', problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
}}/>);

it.each(['constant-speed', 'constant-production', 'rental-charge', 'item-purchase'] as const)('uses the checked affine row for %s, in every relation profile', kind => {
    for (const proofCount of [0, 1, 2] as const) {
        const data = covariationFixture(kind, proofCount);
        const example = (data.table.find(row => row.value.input.numerator !== 0) ?? data.table[0]).value;
        const question = render(data, false), solution = render(data, true);
        expect(question).toContain('from any admissible');
        expect(question).not.toContain('Procedure for any input');
        expect(question).not.toContain('data-role="covariation-equation"');
        expect(solution).toContain('Multiply the');
        expect(solution).toContain(`${exactNumericNotation(example.inputNotation)} × ${exactNumericNotation(data.equation.slopeNotation)} = ${exactNumericNotation(example.scaledInputNotation)}`);
        expect(solution).toContain(`${exactNumericNotation(example.outputNotation)} ${data.output.unit.name}`);
        expect(solution.includes('Add the initial amount')).toBe(kind !== 'constant-speed');
    }
});

const examples: {context: NonlinearQuantityContext; steps: string[]; result: string}[] = [
    {context: {kind: 'garden-plots', plots: 2, extraLength: 3}, steps: ['6 + 3 = 9', '6 × 9 = 54', '2 × 54 = 108'], result: '108 m²'},
    {context: {kind: 'seating-sections', sections: 3, extraSeats: 2}, steps: ['6 + 2 = 8', '6 × 8 = 48', '3 × 48 = 144'], result: '144 seats'},
    {context: {kind: 'shared-fee', base: 8, shared: 120}, steps: ['120 ÷ 6 = 20', '8 + 20 = 28'], result: '28 dollars'},
    {context: {kind: 'station-budget', base: 4, shared: 60, fewerTasks: 2}, steps: ['6 − 2 = 4', '6 × 4 = 24', '60 ÷ 24 = 5/2', '4 × 5/2 = 10', '4 + 10 = 14'], result: '14 dollars'}
];
it.each(examples)('derives the complete $context.kind procedure and checks the supplied input', ({context, steps, result}) => {
    for (const role of ['model', 'locus', 'dependency'] as const) {
        const data = quadraticRationalContext(context, 3, 10, 6, role);
        const question = render(data, false), solution = render(data, true);
        expect(question).toContain('3 to 10');
        expect(question).toContain(context.kind === 'garden-plots' ? 'any real value' : 'any whole number');
        expect(question).not.toContain('Procedure for any input');
        expect(question).not.toContain('nonlinear-rule');
        for (const row of steps) {
            expect(question).not.toContain(row);
            expect(solution).toContain(row);
        }
        expect(solution).toContain(result);
    }
});

it('rejects a procedure that contradicts its domain, context or final witness', () => {
    const data = quadraticRationalContext(examples[2]!.context, 3, 9, 6, 'dependency');
    expect(() => render({...data, example: {...data.example, input: 0}}, false)).toThrow('verified domain');
    const affine = covariationFixture('rental-charge', 0);
    expect(() => render({...affine, table: [{...affine.table[0], value: {...affine.table[0].value, scaledInput: {numerator: 71, denominator: 1}}}, affine.table[1]]}, true)).toThrow('verified domain');
});
