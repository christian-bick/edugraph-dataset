import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PlaneModelPartsGenerator} from '../../../../generators/shape/plane-model-parts/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {PlaneModelPartsProblem} from '../../../../types/problems.ts';
import type {ShapeTileModelViewConfig} from './spec.ts';
import {ShapeTileModelCore} from './view.tsx';

function render(data: PlaneModelPartsProblem, isSolutionView: boolean, material: ShapeTileModelViewConfig['material']): string {
    return renderToStaticMarkup(<ShapeTileModelCore config={{material}} payload={{
        viewId: 'shape-tile-model', problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('tile a plane model', () => {
    it.each(['pattern-blocks', 'digital-tiles'] as const)('supplies every tile and withholds the placements in %s question mode', material => {
        setSeed(material);
        const {data} = new PlaneModelPartsGenerator().generate();
        const question = render(data, false, material);
        const solution = render(data, true, material);
        expect(question.match(/Equilateral triangle tile/g)).toHaveLength(data.placedTiles.length);
        expect(question).not.toContain('data-placed-tile');
        expect(solution.match(/data-placed-tile="true"/g)).toHaveLength(data.placedTiles.length);
        expect(solution.includes('data-role="tile-tray"')).toBe(material === 'digital-tiles');
        expect(solution).toContain('The triangle edges meet and cover the entire outline.');
        expect(question.includes('Geometry software workspace')).toBe(material === 'digital-tiles');
        expect(question).not.toContain('role="button"');
        expect(solution).not.toContain('<button');
    });

    it('rejects a layout missing part of the promised outline', () => {
        const {data} = new PlaneModelPartsGenerator().generate();
        expect(() => render({...data, boundary: data.boundary.slice(1)}, true, 'pattern-blocks')).toThrow('Expected a plane outline');
        expect(() => render(data, true, undefined)).toThrow('Choose physical pattern blocks');
    });
});
