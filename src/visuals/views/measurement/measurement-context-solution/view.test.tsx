import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {MeasurementWordProblem} from '../../../../types/problems.ts';
import {MeasurementContextSolutionCore} from './view.tsx';

const measured = (numerator: number, denominator = 1) => ({role: 'measured', value: {numerator, denominator}} as const);
const groups = {role: 'group-count', count: 2} as const;
const contexts = [
    {measurementKind: 'length', unitId: 'meter'}, {measurementKind: 'time', unitId: 'hour'},
    {measurementKind: 'liquid-volume', unitId: 'liter'}, {measurementKind: 'weight', unitId: 'kilogram'},
    {measurementKind: 'money', unitId: 'dollar'}
] as const;

function render(data: MeasurementWordProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<MeasurementContextSolutionCore config={{}} payload={{
        viewId: 'measurement-context-solution', problem: {type: 'measurement', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('same-unit contextual measurement arithmetic', () => {
    it.each(contexts)('keeps the operation implicit for all story types in $unitId', context => {
        const decimalDenominator = context.unitId === 'dollar' ? 100 : 10;
        const decimal = (tenths: number) => measured(tenths * (decimalDenominator / 10), decimalDenominator);
        const examples: MeasurementWordProblem[] = [
            {...context, numberKind: 'integer', operation: 'addition', operands: [measured(2), measured(3)], answer: measured(5).value},
            {...context, numberKind: 'integer', operation: 'subtraction', operands: [measured(5), measured(3)], answer: measured(2).value},
            {...context, numberKind: 'integer', operation: 'multiplication', operands: [groups, measured(3)], answer: measured(6).value},
            {...context, numberKind: 'integer', operation: 'division', operands: [measured(6), groups], answer: measured(3).value},
            {...context, numberKind: 'fraction', operation: 'addition', operands: [measured(1, 5), measured(2, 5)], answer: measured(3, 5).value},
            {...context, numberKind: 'fraction', operation: 'subtraction', operands: [measured(3, 5), measured(1, 5)], answer: measured(2, 5).value},
            {...context, numberKind: 'fraction', operation: 'multiplication', operands: [groups, measured(1, 5)], answer: measured(2, 5).value},
            {...context, numberKind: 'fraction', operation: 'division', operands: [measured(2, 5), groups], answer: measured(1, 5).value},
            {...context, numberKind: 'decimal', operation: 'addition', operands: [decimal(13), decimal(12)], answer: decimal(25).value},
            {...context, numberKind: 'decimal', operation: 'subtraction', operands: [decimal(25), decimal(12)], answer: decimal(13).value},
            {...context, numberKind: 'decimal', operation: 'multiplication', operands: [groups, decimal(13)], answer: decimal(26).value},
            {...context, numberKind: 'decimal', operation: 'division', operands: [decimal(26), groups], answer: decimal(13).value}
        ];
        for (const data of examples) {
            const question = render(data, false);
            const solution = render(data, true);
            expect(question).not.toContain('worked-equation');
            expect(question).not.toContain('measure-answer');
            expect(question).not.toContain(data.operation);
            expect(question).toContain('Show your calculation and include the unit');
            expect(solution).toContain('worked-equation');
            expect(solution).toContain('measure-answer');
            expect(solution).toMatch(/ = [^<]+/);
            const story = question.match(/data-role="measurement-story">[^<]+/u)![0];
            expect(solution).toContain(story);
        }
    });

    it('requires a mathematically correct measured answer', () => {
        expect(() => render({measurementKind: 'length', unitId: 'meter', numberKind: 'integer', operation: 'addition',
            operands: [measured(2), measured(3)], answer: measured(6).value}, true)).toThrow('Expected a coherent same-unit');
    });
});
