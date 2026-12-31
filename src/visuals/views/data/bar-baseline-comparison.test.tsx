import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../generators/statistics/quantitative-display-scales/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {QuantitativeDisplayProblem} from '../../../types/problems.ts';
import {BarBaselineCritiqueCore} from './bar-baseline-critique/view.tsx';
import {MediaChartCritiqueCore} from './media-chart-critique/view.tsx';

const config = {display: 'bar-graph', feature: 'compare-baselines'} as const;

function render(data: QuantitativeDisplayProblem, solution: boolean, media: boolean, seed: number) {
    const Core = media ? MediaChartCritiqueCore : BarBaselineCritiqueCore;
    const viewId = media ? 'media-chart-critique' : 'bar-baseline-critique';
    return renderToStaticMarkup(<Core payload={{viewId, targetLabels: [], seed,
        problem: {type: 'statistics', data, labels: []}, isSolutionView: solution}} />);
}

it.each([false, true])('compares the two scales with media mode %s', media => {
    setSeed(12);
    const {data} = generator.generate(config);
    const [leader, runnerUp] = [...data.data].sort((a, b) => b.value - a.value);
    const top = data.intervals * data.increment;
    for (const seed of [0, 1]) {
        const question = render(data, false, media, seed);
        const solution = render(data, true, media, seed);
        for (const html of [question, solution]) {
            const starts = [...html.matchAll(/data-baseline="(\d+)" data-top-tick="(\d+)"/g)];
            expect(starts.map(match => Number(match[1]))).toEqual(seed === 0 ? [0, data.truncatedReference] : [data.truncatedReference, 0]);
            expect(starts.map(match => Number(match[2]))).toEqual([top, top]);
            expect(html.match(/<rect /g)).toHaveLength(6);
            expect(html.includes('data-role="headline"')).toBe(media);
            if (media) {
                expect(html).toContain(`Headline published with Chart ${seed === 0 ? 'B' : 'A'}`);
                expect(html).toContain(`${leader!.name} pulls far ahead`);
            }
        }
        expect(question).not.toContain('data-role="baseline-explanation"');
        expect(question).not.toContain('data-role="headline-explanation"');
        expect(question.includes('What might the editor be trying to suggest')).toBe(media);
        expect(solution).toContain(`a difference of ${leader!.value - runnerUp!.value} in both charts`);
        expect(solution).toContain('full bar lengths show the counts in proportion');
        expect(solution.includes('data-role="headline-explanation"')).toBe(media);
    }
});

it('rejects legacy and invalid chart data', () => {
    setSeed(18);
    const {data} = generator.generate(config);
    const invalid = [
        {...data, truncatedReference: undefined}, {...data, truncatedReference: 0},
        {...data, truncatedReference: 1}, {...data, truncatedReference: data.increment * (data.intervals - 1)},
        {...data, data: [data.data[0], data.data[0], data.data[2]] as const}, {...data, reference: 10}
    ];
    for (const entry of invalid) expect(() => render(entry, false, false, 0)).toThrow('zero and truncated bar scales');
});
