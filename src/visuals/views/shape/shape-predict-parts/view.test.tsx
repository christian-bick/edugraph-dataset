import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../../lib/random.ts';
import {ShapeDissectionScenesGenerator} from '../../../../generators/shape/shape-dissection-scenes/generator.ts';
import type {ShapeDissectionSceneProblem} from '../../../../types/problems.ts';
import {ShapePredictPartsCore} from './view.tsx';

setSeed('shape prediction');
const fixture = new ShapeDissectionScenesGenerator().generate().data;

function render(isSolutionView: boolean, data: ShapeDissectionSceneProblem = fixture, seed = 0) {
    return renderToStaticMarkup(<ShapePredictPartsCore config={{}} payload={{
        viewId: 'shape-predict-parts', problem: {type: 'shape', data, labels: []}, targetLabels: [], seed, isSolutionView
    }} />);
}

describe('shape cut prediction', () => {
    it('shows the cut and all candidate silhouettes without identifying the matching pair', () => {
        const html = render(false);
        expect(html).toContain('Rectangle with a slanted cut');
        expect(html.match(/Pair of separated pieces/g)).toHaveLength(3);
        expect(html).not.toContain('data-correct-choice');
        expect(html).not.toContain('data-role="dissection-answer"');
    });

    it.each([[0, 'A'], [1, 'C'], [2, 'B']] as const)('shows the matching pair %s after reordering', (seed, letter) => {
        const html = render(true, fixture, seed);
        expect(html).toContain(`data-correct-choice="${letter}"`);
        expect(html).toContain(`Pair ${letter} matches the pieces above and below the cut.`);
        expect(html.match(/fill="#dbeafe"/g)).toHaveLength(2);
        expect(html.match(/fill="#fef3c7"/g)).toHaveLength(2);
    });

    it('rejects alternatives with congruent piece pairs', () => {
        expect(() => render(true, {...fixture, sections: [fixture.sections[0], fixture.sections[0], fixture.sections[2]]}))
            .toThrow('Expected one rectangle cut and three distinct pairs');
    });
});
