import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {MeasuredQuantitySetProblem, MeasuredQuantityUnit} from '../../../types/problems.ts';
import {MeasureQuantityCompareCore} from './measure-quantity-compare/view.tsx';
import {MeasureQuantityOrderCore} from './measure-quantity-order/view.tsx';

type Values = MeasuredQuantitySetProblem['values'];
type Direction = 'ascending' | 'descending';

const makePayload = (unit: MeasuredQuantityUnit, values: Values, isSolutionView: boolean) => ({
    problem: {type: 'measurement' as const, data: {kind: 'measured-quantity-set' as const, unit, values}, labels: []},
    targetLabels: [], seed: 1, isSolutionView
});

const compare = (unit: MeasuredQuantityUnit, values: Values, solution: boolean) => renderToStaticMarkup(
    <MeasureQuantityCompareCore config={{}} payload={{...makePayload(unit, values, solution), viewId: 'measure-quantity-compare'}} />
);

const order = (unit: MeasuredQuantityUnit, values: Values, direction: Direction, solution: boolean) => renderToStaticMarkup(
    <MeasureQuantityOrderCore config={{direction}} payload={{...makePayload(unit, values, solution), viewId: 'measure-quantity-order'}} />
);

function sequence(html: string, role: string): string[] {
    const row = html.match(new RegExp(`data-role="${role}"[^>]*>(.*?)</[uo]l>`))?.[1] ?? '';
    return [...row.matchAll(/<span[^>]*>(.*?)<\/span>/g)].map(([, amount]) => amount!);
}

describe('written comparisons of like-unit measurements', () => {
    it.each([
        [[71, 29, 55, 34], '&gt;'],
        [[29, 71, 55, 34], '&lt;'],
        [[71, 71, 55, 34], '=']
    ] as const)('compares the first pair of %j and only fills the sign in solution', (values, sign) => {
        const [left, right] = values;
        const question = compare('euro', values, false);
        const solution = compare('euro', values, true);
        expect(question).toContain('Choose the sign');
        expect(question).toContain('data-role="relation">?</span>');
        expect(solution).toContain(`data-role="relation">${sign}</span>`);
        for (const html of [question, solution]) {
            expect(html).toContain(`${left} €`);
            expect(html).toContain(`${right} €`);
            expect(html).not.toContain('55 €');
            expect(html).not.toContain('34 €');
        }
    });

    it.each([
        ['euro', '€'],
        ['metre', 'm'],
        ['minute', 'min'],
        ['kilogram', 'kg'],
        ['square-metre', 'm²'],
        ['cubic-metre', 'm³']
    ] as const)('preserves %s readings and unit notation in both leaves', (unit, symbol) => {
        const values = [71, 29, 55, 34] as const;
        for (const solution of [false, true]) {
            const comparison = compare(unit, values, solution);
            expect(comparison).toContain(`71 ${symbol}</span>`);
            expect(comparison).toContain(`29 ${symbol}</span>`);
            for (const direction of ['ascending', 'descending'] as const) {
                const ordering = order(unit, values, direction, solution);
                expect(sequence(ordering, 'given-amounts')).toEqual(values.map(value => `${value} ${symbol}`));
                const expected = direction === 'ascending' ? [29, 34, 55, 71] : [71, 55, 34, 29];
                expect(sequence(ordering, 'ordered-amounts')).toEqual(solution ? expected.map(value => `${value} ${symbol}`) : []);
                expect(ordering).toContain(direction === 'ascending' ? 'least to greatest' : 'greatest to least');
            }
        }
    });

    it('can order the distinct measurements of an equality payload', () => {
        const values = [44, 44, 63, 28] as const;
        expect(sequence(order('metre', values, 'ascending', false), 'given-amounts')).toEqual(['44 m', '63 m', '28 m']);
        expect(sequence(order('metre', values, 'ascending', true), 'ordered-amounts')).toEqual(['28 m', '44 m', '63 m']);
    });

    it('keeps the original question unsolved for an already ordered payload', () => {
        expect(sequence(order('minute', [29, 34, 55, 71], 'ascending', false), 'given-amounts')).toEqual(['34 min', '55 min', '71 min', '29 min']);
    });

    it('rejects duplicate companion values in both leaves', () => {
        const invalid = [29, 34, 55, 55] as const;
        expect(() => compare('kilogram', invalid, false)).toThrow('at least three distinct values');
        expect(() => order('kilogram', invalid, 'descending', true)).toThrow('at least three distinct values');
    });
});
