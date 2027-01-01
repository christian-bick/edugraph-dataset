import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {StatisticalGraphProblem} from '../../../../types/problems.ts';
import type {DigitalFrequencyDisplayViewConfig} from './spec.ts';
import {DigitalFrequencyDisplayCore} from './view.tsx';

const viewId = 'digital-frequency-display';
const categories = [
    {id: 'apple', count: 15}, {id: 'book', count: 35}, {id: 'kite', count: 20}
] as const;
const data: StatisticalGraphProblem = {categories, scale: 5};
const render = (config: DigitalFrequencyDisplayViewConfig, isSolutionView: boolean, problemData = data) => {
    const payload: ViewRenderPayload<typeof viewId> = {
        problem: {type: 'statistics', labels: [], data: problemData},
        seed: 11,
        isSolutionView,
        targetLabels: [],
        viewId
    };
    return renderToStaticMarkup(<DigitalFrequencyDisplayCore config={config} payload={payload} />);
};

describe('digital frequency display', () => {
    it.each([
        ['table', 'Frequency table'],
        ['bar', 'Frequency bar graph'],
        ['picture', 'Frequency picture graph']
    ] as const)('shows a blank %s preview with choices unresolved', (format, preview) => {
        const html = render({format, omittedCategoryIndex: 2}, false);
        expect(html).toContain('apples and books');
        expect(html).toContain('Identify the source records and the labels you would use');
        expect(html).toContain(`aria-label="${preview}"`);
        expect(html.match(/data-selected="false"/g)).toHaveLength(3);
        expect(html).not.toContain('<input');
        expect(html).not.toContain('data-category=');
        expect(html).not.toContain('<th scope="row"');
        expect(html.match(/data-role="display-label">—<\/dd>/g)).toHaveLength(2);
    });

    it('shows the two requested table rows and filled labels', () => {
        const html = render({format: 'table', omittedCategoryIndex: 1}, true);
        expect(html).toContain('apples and kites');
        expect(html.match(/data-selected="true"/g)).toHaveLength(2);
        expect(html).toContain('>Item type</th>');
        expect(html).toContain('>Number of items</th>');
        expect(html.match(/<th scope="row"/g)).toHaveLength(2);
        expect(html).toContain('>Apples</th>');
        expect(html).toContain('>Kites</th>');
        expect(html).not.toContain('>Books</th>');
        expect(html).toContain('>15</td>');
        expect(html).toContain('>20</td>');
    });

    it('places bars at the exact scale for the requested selection', () => {
        const html = render({format: 'bar', omittedCategoryIndex: 0}, true);
        expect(html).toContain('0</text>');
        expect(html).toContain('40</text>');
        expect(html).toMatch(/data-category="book".*width="196".*Books: 35/);
        expect(html).toMatch(/data-category="kite".*width="112".*Kites: 20/);
        expect(html).not.toContain('data-category="apple"');
    });

    it('uses the supplied key and exact number of symbols', () => {
        const html = render({format: 'picture', omittedCategoryIndex: 2}, true);
        expect(html).toContain('equals 5 items');
        expect(html).toContain('aria-label="15 items"');
        expect(html).toContain('aria-label="35 items"');
        expect(html.match(/aria-hidden="true"/g)).toHaveLength(11);
        expect(html).not.toContain('data-category="kite"');
    });

    it('rejects invalid counts through the shared validation', () => {
        const invalid = {...data, categories: [{id: 'apple', count: 2}, categories[1], categories[2]]} as const;
        const config = {format: 'table', omittedCategoryIndex: 0} as const;
        expect(() => render(config, true, invalid)).toThrow('whole-number multiples');
    });
});
