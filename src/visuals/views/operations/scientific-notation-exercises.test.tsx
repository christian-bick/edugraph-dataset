import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ScientificNotationArithmeticProblem} from '../../../types/problems.ts';
import {
    ScientificCalculationTask, ScientificCalculatorTask, ScientificFactorTask,
    ScientificMagnitudeTask, ScientificMeasurementTask
} from './scientific-notation-exercises.tsx';

describe('scientific notation rendered evidence', () => {
    it('withholds the one-digit estimate when rounding carries to the next power of ten', () => {
        const data = {kind: 'scientific-magnitude', raw: '9800', estimate: {coefficient: 1, exponent: 4, decimal: '10000'}} as const;
        const question = renderToStaticMarkup(<ScientificMagnitudeTask data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<ScientificMagnitudeTask data={data} answer/>);
        expect(question).toContain('9800');
        expect(question).not.toContain('10<sup>4</sup>');
        expect(solution).toContain('10<sup>4</sup>');
    });

    it('shows both estimates before comparing in a shared unit', () => {
        const data = {kind: 'scientific-factor', leftRaw: '8300', rightRaw: '380',
            left: {coefficient: 8, exponent: 3, decimal: '8000'},
            right: {coefficient: 4, exponent: 2, decimal: '400'},
            factor: {coefficient: 2, exponent: 1, decimal: '20'}} as const;
        const question = renderToStaticMarkup(<ScientificFactorTask data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<ScientificFactorTask data={data} answer/>);
        expect(question).not.toContain('20 times');
        expect(solution).toContain('20 times');
        expect(solution).toContain('The units cancel');
    });

    it('uses the E display in the question and explains a negative exponent in the solution', () => {
        const data = {kind: 'scientific-calculator', value: {coefficient: 3.2, exponent: -7, decimal: '0.00000032'}} as const;
        const question = renderToStaticMarkup(<ScientificCalculatorTask data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<ScientificCalculatorTask data={data} answer/>);
        expect(question).toContain('E−7');
        expect(question).not.toContain(data.value.decimal);
        expect(solution).toContain(data.value.decimal);
        expect(solution).toContain('left');
    });

    it('evidences mixed notation alongside alignment, while leaving the result hidden in Question Mode', () => {
        const data: ScientificNotationArithmeticProblem = {kind: 'scientific-notation-arithmetic', operation: '+',
            left: {coefficient: 6, exponent: -1, decimal: '0.6'}, right: {coefficient: 4, exponent: -2, decimal: '0.04'},
            alignedRightCoefficient: 0.4, result: {coefficient: 6.4, exponent: -1, decimal: '0.64'}};
        const question = renderToStaticMarkup(<ScientificCalculationTask data={data} answer={false} mixed/>);
        const solution = renderToStaticMarkup(<ScientificCalculationTask data={data} answer mixed/>);
        expect(question).toContain('0.6');
        expect(question).toContain('10<sup>−2</sup>');
        expect(question).not.toContain('6.4');
        expect(solution).toContain('common power of ten');
        expect(solution).toContain('6.4');
    });

    it('needs meter-to-millimeter scaling to express the requested annual rate', () => {
        const data = {kind: 'scientific-measurement', context: 'seafloor spreading',
            metres: {coefficient: 5, exponent: -3, decimal: '0.005'},
            millimetres: {coefficient: 5, exponent: 0, decimal: '5'},
            kilometres: {coefficient: 5, exponent: -6, decimal: '0.000005'}} as const;
        const question = renderToStaticMarkup(<ScientificMeasurementTask data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<ScientificMeasurementTask data={data} answer/>);
        expect(question).toContain('0.005 m/year');
        expect(question).not.toContain('10<sup>0</sup>');
        expect(solution).toContain('10<sup>0</sup>');
        expect(solution).toContain('mm/year');
    });
});
