import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {ScaleDrawingReproductionsGenerator} from '../../../../generators/geometry/scale-drawing-reproductions/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {scaleValue} from '../scale-drawing-presentation.tsx';
import {ScalePlanConstructionCore} from './view.tsx';

it('gives actual dimensions and a blank grid before showing the scaled rectangle and both checks', () => {
    setSeed(12);
    const {data} = new ScaleDrawingReproductionsGenerator().generate();
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<ScalePlanConstructionCore payload={{
        problem: {type: 'shape', data, labels: []}, viewId: 'scale-plan-construction', targetLabels: [], seed: 12, isSolutionView
    }} />);
    const question = render(false);
    expect(question).toContain(`${scaleValue(data.actual.width)} m wide`);
    expect(question).toContain('Blank centimeter drawing grid');
    expect(question).not.toContain('scale-reproduction-outline');
    const solution = render(true);
    for (const role of ['scale-reproduction-outline', 'scale-drawing-key', 'scale-plan-width', 'scale-plan-length']) {
        expect(solution).toContain(`data-role="${role}"`);
    }
});
