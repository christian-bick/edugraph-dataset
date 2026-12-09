import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import structure from '../../../generators/algebra/complex-number-structure-relations/generator.ts';
import {complexArithmetic} from '../../../types/problem-guards/complex-numbers.ts';
import {ComplexArithmeticCalculationTask, ComplexStandardFormTask, ImaginaryUnitDefinitionTask} from './complex-number-tasks.tsx';

it.each([[4, -3], [0, 3], [5, 0], [0, 0]])('gives both structure prompts for parts %d, %d', (real, imaginary) => {
    const data = {...structure.generate({}).data, example: {real, imaginary}};
    for (const answer of [false, true]) {
        const unit = renderToStaticMarkup(<ImaginaryUnitDefinitionTask data={data} answer={answer}/>);
        const form = renderToStaticMarkup(<ComplexStandardFormTask data={data} answer={answer}/>);
        expect(unit).toContain('denotes the imaginary unit');
        expect(unit.includes('i² = −1')).toBe(answer);
        expect(form).toContain('State the number set');
        expect(form.includes('a + bi')).toBe(answer);
        expect(form.includes('a, b ∈ ℝ')).toBe(answer);
        if (real === 0 && imaginary === 0 && answer) expect(form).toContain('0 + 0i = 0');
    }
});

it.each([['add', '−2 − 3i'], ['subtract', '−8 + 7i'], ['multiply', '−5 + 31i']] as const)(
    'shows the %s intermediate work before the standard-form result', (operation, result) => {
        const data = complexArithmetic(operation, {real: -5, imaginary: 2}, {real: 3, imaginary: -5});
        for (const answer of [false, true]) {
            const html = renderToStaticMarkup(<ComplexArithmeticCalculationTask data={data} answer={answer}/>);
            expect(html).toContain('commutativity and associativity of addition');
            expect(html.includes('Worked answer')).toBe(answer);
            expect(html.includes(' = ' + result)).toBe(answer);
            if (operation === 'subtract') expect(html.includes('The opposite of')).toBe(answer);
            if (operation === 'multiply' && answer) expect(html).toContain('−15 + 25i + 6i − 10i²');
        }
        expect(() => renderToStaticMarkup(<ComplexArithmeticCalculationTask data={{...data, result: {real: 99, imaginary: 2}}} answer/>)).toThrow('signed component terms');
    });
