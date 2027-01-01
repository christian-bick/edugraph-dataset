import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {DimensionedSolidModelsGenerator} from '../../../generators/shape/dimensioned-solid-models/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {DimensionedSolidModelProblem} from '../../../types/problems.ts';
import {AssembleSpecifiedSolidCore} from './assemble-specified-solid/view.tsx';
import {IdentifyModelSolidCore} from './identify-model-solid/view.tsx';
import {modelBaseNames, modelName, specifiedStickGroups} from './specified-solid-figures.tsx';

const generator = new DimensionedSolidModelsGenerator();
function payload<V extends 'assemble-specified-solid' | 'identify-model-solid'>(viewId: V, data: DimensionedSolidModelProblem,
    isSolutionView: boolean): ViewRenderPayload<V> {
    return {viewId, targetLabels: [], seed: 1, isSolutionView, problem: {type: 'shape', data, labels: []}};
}

it.each(['prism', 'pyramid'] as const)('builds the whole physical %s with scaled sticks and joints', family => {
    const {data} = generator.generate({family});
    const render = (solved: boolean) => renderToStaticMarkup(<AssembleSpecifiedSolidCore config={{medium: 'sticks'}}
        payload={payload('assemble-specified-solid', data, solved)} />);
    const q = render(false), s = render(true);
    expect(q.match(/data-role="specified-frame-stick"/g)).toHaveLength(data.solid.edges.length);
    expect(q.match(/data-role="specified-frame-joint"/g)).toHaveLength(data.solid.vertices.length);
    expect(q).not.toContain('assembled-model-stick');
    expect(s.match(/data-role="assembled-model-stick"/g)).toHaveLength(data.solid.edges.length);
    expect(s.match(/data-role="assembled-model-joint"/g)).toHaveLength(data.solid.vertices.length);
    expect(s.match(/data-role="marked-model-base"/g)).toHaveLength(data.baseFaceIds.length);
    expect(s).toContain('solid-assembly-correspondence');
    expect(specifiedStickGroups(data).flatMap(group => group.edges)).toHaveLength(data.solid.edges.length);
});

it.each(['prism', 'pyramid'] as const)('shows blank coordinates and the completed digital %s', family => {
    const {data} = generator.generate({family});
    const render = (solved: boolean) => renderToStaticMarkup(<AssembleSpecifiedSolidCore config={{medium: 'digital'}}
        payload={payload('assemble-specified-solid', data, solved)} />);
    const q = render(false), s = render(true);
    expect(q.match(/data-role="vertex-coordinate"><\/td>/g)).toHaveLength(data.solid.vertices.length * 3);
    expect(s.match(/data-role="vertex-coordinate">[^<]+<\/td>/g)).toHaveLength(data.solid.vertices.length * 3);
    expect(q).not.toContain('<button');
    expect(q).not.toContain('entered-solid-faces');
    expect(q).not.toContain('data-role="model-face"');
    expect(s).toContain('The specified dimensions and faces match.');
    expect(s.match(/data-role="model-face"/g)).toHaveLength(data.solid.faces.length);
    expect(s).toContain('entered-solid-faces');
    expect(s).toContain('solid-assembly-correspondence');
});

it('works for all four solid shapes and only names or outlines the bases in solution mode', () => {
    const shapes = new Set<string>();
    for (const family of ['prism', 'pyramid'] as const) {
        for (let seed = 0; seed < 20; seed++) {
            setSeed(seed);
            const {data} = generator.generate({family});
            if (shapes.has(data.solidKind)) continue;
            const render = (solved: boolean) => renderToStaticMarkup(<IdentifyModelSolidCore
                payload={payload('identify-model-solid', data, solved)} />);
            const q = render(false), s = render(true);
            expect(q).not.toContain(modelName(data));
            expect(q).not.toContain('marked-model-base');
            expect(s).toContain(modelName(data));
            expect(s.match(/data-role="marked-model-base"/g)).toHaveLength(data.baseFaceIds.length);
            for (const base of modelBaseNames(data)) expect(s).toContain(base);
            shapes.add(data.solidKind);
        }
    }
    expect(shapes.size).toBe(4);
});
