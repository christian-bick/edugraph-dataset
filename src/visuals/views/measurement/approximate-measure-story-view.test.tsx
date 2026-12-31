import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ApproximateMeasurementStoryProblem} from '../../../types/problems.ts';
import {ApproximateMeasureStoryView} from './approximate-measure-story-view.tsx';

const trail: ApproximateMeasurementStoryProblem = {
    kind: 'approximate-measurement-story', unit: 'metre', operation: 'addition', measured: [37, 46], rounded: [40, 50],
    estimate: 90, proposed: 97, roundingErrorBound: 10
};

function render(task: 'estimate' | 'judge', isSolutionView: boolean, data = trail) {
    return renderToStaticMarkup(<ApproximateMeasureStoryView viewId="approximate-measure-story-test" task={task} payload={{
        viewId: 'approximate-measure-story-test', problem: {type: 'measurement', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('approximate measurement story views', () => {
    it('shows the two readings and withholds the estimate and a candidate in the calculation task', () => {
        const question = render('estimate', false);
        expect(question).toContain('One stretch of a trail measures 37 m and the next stretch measures 46 m.');
        expect(question).toContain('Estimate the total length');
        expect(question).not.toContain('97 m');
        expect(question).not.toContain('90 m');
        expect(render('estimate', true)).toContain('40 m + 50 m = 90 m');
    });

    it('judges both sides of the interval without revealing the verdict in the question', () => {
        const question = render('judge', false);
        expect(question).toContain('A proposed value for the total length is 97 m.');
        expect(question).not.toContain('is plausible');
        const solution = render('judge', true);
        expect(solution).toContain('from 80 m to 100 m');
        expect(solution).toContain('97 m is plausible because it is inside that interval.');
        expect(render('judge', true, {...trail, proposed: 72})).toContain('72 m is implausible because it is outside');
    });

    it.each([['kilogram', 'kg', 'mass'], ['minute', 'min', 'time']] as const)
        ('retains the given unit for a difference in %s', (unit, abbreviation, quantity) => {
            const data = {...trail, unit, operation: 'subtraction' as const, measured: [64, 18] as const,
                rounded: [60, 20] as const, estimate: 40};
            expect(render('estimate', false, data)).toContain(`Estimate the remaining ${quantity}`);
            expect(render('estimate', true, data)).toContain(`60 ${abbreviation} − 20 ${abbreviation} = 40 ${abbreviation}`);
        });

    it('rejects an estimate that disagrees with rounding', () => {
        expect(() => render('judge', true, {...trail, estimate: 80})).toThrow('Expected coherent rounding evidence');
    });
});
