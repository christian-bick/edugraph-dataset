import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {NumbersOrderCore} from './view.tsx';

const wideValues = [7, 126, 4000, 999999, 1000000];

function render(numbers: readonly number[], isDesc: boolean, isSolutionView: boolean) {
    return renderToStaticMarkup(<NumbersOrderCore config={{isDesc}} payload={{
        viewId: 'numbers-order',
        problem: {type: 'ordering', data: {numbers}, labels: []},
        targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('wide numbers-order rendering', () => {
    it.each([false, true])('shows every value and withholds the descending=%s answer', isDesc => {
        const question = render(wideValues, isDesc, false);
        const solution = render(wideValues, isDesc, true);
        const values = ['7', '126', '4,000', '999,999', '1,000,000'];

        expect(question).toContain(`Arrange the numbers in ${isDesc ? 'descending' : 'ascending'} order`);
        expect(question).toContain('w-[104px]');
        expect(question).not.toContain('text-emerald-700');
        for (const value of values) expect(question).toContain(`>${value}</div>`);

        const slotValues = [...solution.matchAll(/text-emerald-700[^>]*>([\d,]+)<\/div>/g)].map(match => match[1]);
        expect(slotValues).toEqual(isDesc ? values.toReversed() : values);
    });

    it('preserves the compact layout for legacy payloads', () => {
        const output = render([-10, -5, 0, 12, 100], false, true);
        expect(output).toContain('w-[50px]');
        expect(output).not.toContain('w-[104px]');
        expect(output).toContain('>100</div>');
    });
});
