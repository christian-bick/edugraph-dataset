import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {DimensionedSolidModelsGenerator} from '../../../generators/shape/dimensioned-solid-models/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {DrawObliqueProjectionCore} from './draw-oblique-projection/view.tsx';
import {ReadObliqueDrawingCore} from './read-oblique-drawing/view.tsx';
import {modelName} from './specified-solid-figures.tsx';

const generator = new DimensionedSolidModelsGenerator();

it.each(['prism', 'pyramid'] as const)('leaves rear vertices for the learner and draws the exact %s model in solution mode', family => {
    setSeed(52);
    const {data} = generator.generate({family});
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<DrawObliqueProjectionCore
        payload={{problem: {data}, seed: 82, isSolutionView} as ViewRenderPayload<'draw-oblique-projection'>} />);
    const q = render(false);
    expect(q).toContain('Front face in true shape');
    expect(q).toMatch(/half the length|the full length/);
    expect(q).toContain('Full solid depth');
    expect(q).not.toContain('data-role="oblique-solid"');
    expect(q).not.toContain('data-role="oblique-edge"');
    const s = render(true);
    expect(s).toContain('oblique-construction-answer');
    expect(s.match(/data-role="oblique-edge"/g)).toHaveLength(data.solid.edges.length);
    expect(s).toContain('data-hidden="true"');
    expect(s).toContain('data-hidden="false"');
});

it.each(['prism', 'pyramid'] as const)('shows the same labelled drawing and delays %s classification and base overlays until solution', family => {
    setSeed(42);
    const {data} = generator.generate({family});
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<ReadObliqueDrawingCore
        payload={{problem: {data}, seed: 71, isSolutionView} as ViewRenderPayload<'read-oblique-drawing'>} />);
    const q = render(false);
    expect(q).toContain('Up in the solid');
    expect(q.match(/data-role="oblique-vertex"/g)).toHaveLength(data.solid.vertices.length);
    expect(q).not.toContain(modelName(data));
    expect(q).not.toContain('oblique-hidden-faces');
    const s = render(true);
    expect(s).toContain(modelName(data));
    expect(s).toContain('oblique-hidden-faces');
    expect(s.match(/data-role="oblique-base"/g)).toHaveLength(data.baseFaceIds.length);
    expect(s.match(/data-role="oblique-edge"/g)).toHaveLength(data.solid.edges.length);
});


it('supplies the full-depth instruction when a shallow rectangular pyramid would lack hidden edges at half depth', () => {
    setSeed(31);
    const {data} = generator.generate({family: 'pyramid'});
    expect(data.solidKind).toBe('rectangular-pyramid');
    const payload = {problem: {data}, seed: 1, isSolutionView: true} as ViewRenderPayload<'draw-oblique-projection'>;
    const solution = renderToStaticMarkup(<DrawObliqueProjectionCore payload={payload} />);
    expect(solution).toContain('the full length of the depth gauge');
    expect(solution).toContain('data-hidden="true"');
    expect(solution).toContain('data-hidden="false"');
});
