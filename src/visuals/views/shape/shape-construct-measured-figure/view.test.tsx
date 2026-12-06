import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {ConstrainedFigureGeometryGenerator} from '../../../../generators/shape/constrained-figure-geometry/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ShapeConstructMeasuredFigureCore} from './view.tsx';

it.each([
    ['triangle', 'freehand', 'Sketch freehand'],
    ['right-trapezoid', 'digital', 'geometry-software'],
    ['circle', 'physical-tools', 'construction-compass']
] as const)('presents the %s instruction and projects the %s construction', (form, presentation, cue) => {
    setSeed(12);
    const {data} = new ConstrainedFigureGeometryGenerator().generate({form});
    const payload: Omit<ViewRenderPayload<'shape-construct-measured-figure'>, 'isSolutionView'> = {
        viewId: 'shape-construct-measured-figure', seed: 1, targetLabels: [],
        problem: {type: 'shape', data, labels: []}
    };
    const draw = (isSolutionView: boolean) => renderToStaticMarkup(<ShapeConstructMeasuredFigureCore
        config={{presentation}} payload={{...payload, isSolutionView}} />);
    const question = draw(false), solution = draw(true);
    expect(question).toContain(cue);
    expect(question).toContain('drawing-space');
    expect(question).not.toContain('completed-construction');
    expect(solution).toContain(cue);
    expect(solution).toContain('completed-construction');
});
