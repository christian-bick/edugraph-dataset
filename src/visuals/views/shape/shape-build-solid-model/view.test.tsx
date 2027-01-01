import {Area} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {SolidModelPartsGenerator} from '../../../../generators/shape/solid-model-parts/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {SolidModelPartsProblem} from '../../../../types/solid-model-parts.ts';
import type {SolidModelMedium} from '../solid-model-view.tsx';
import {spec} from './spec.ts';
import {ShapeBuildSolidModelCore} from './view.tsx';

const generator = new SolidModelPartsGenerator();

function render(data: SolidModelPartsProblem, medium: SolidModelMedium, isSolutionView: boolean) {
    return renderToStaticMarkup(<ShapeBuildSolidModelCore config={{medium}} payload={{
        viewId: 'shape-build-solid-model', problem: {type: 'shape', data, labels: []},
        seed: 1, targetLabels: [], isSolutionView
    }} />);
}

describe('build a solid model from supplied parts', () => {
    it('shows the same six faces and gives the seven boundary edge joins only in the solution', () => {
        setSeed(12);
        const {data} = generator.generate({parts: 'boundary'});
        const question = render(data, 'shell', false), solution = render(data, 'shell', true);
        expect(question.match(/data-role="shell-face"/g)).toHaveLength(6);
        expect(question.match(/data-role="shell-fold"/g)).toHaveLength(5);
        expect(question.match(/data-role="shell-edge-mark"/g)).toHaveLength(14);
        expect(question).not.toContain('data-role="folded-edge-pair"');
        expect(solution.match(/data-role="folded-edge-pair"/g)).toHaveLength(7);
        const pairs = [...solution.matchAll(/data-role="folded-edge-pair">([A-P]) ↔ ([A-P])/g)];
        expect(new Set(pairs.flatMap(match => [match[1], match[2]])).size).toBe(14);
        const boundaryMarks = [...solution.matchAll(/data-role="paired-cut-edge" data-pair="(\d)"/g)];
        for (let pair = 0; pair < 7; pair++) expect(boundaryMarks.filter(match => Number(match[1]) === pair)).toHaveLength(2);
    });

    it('supplies twelve sticks and eight connectors before showing the complete matched frame', () => {
        setSeed(12);
        const {data} = generator.generate({parts: 'boundary'});
        const question = render(data, 'frame', false), solution = render(data, 'frame', true);
        expect(question.match(/data-role="frame-stick"/g)).toHaveLength(12);
        expect(question.match(/data-role="frame-connector"/g)).toHaveLength(8);
        expect(question).not.toContain('data-role="completed-solid-frame"');
        expect(solution.match(/data-role="assembled-stick"/g)).toHaveLength(12);
        expect(solution.match(/data-role="assembled-joint"/g)).toHaveLength(8);
    });

    it.each(['physical-cubes', 'virtual-cubes'] as const)('shows every genuinely concealed cube in the %s solution', medium => {
        setSeed(12);
        const {data} = generator.generate({parts: 'filled'});
        if (data.construction !== 'filled') throw new Error('Expected unit cubes.');
        const question = render(data, medium, false), solution = render(data, medium, true);
        expect(question.match(/data-role="cube-layer"/g)).toHaveLength(data.bounds.layers);
        expect(question).not.toContain('data-filled="true"');
        if (medium === 'virtual-cubes') {
            expect(question).toContain('Click a cell to place a cube.');
            expect(question.match(/data-role="virtual-cube-cell"/g)).toHaveLength(data.occupiedCells.length);
            expect(question).toContain('aria-pressed="false"');
            expect(solution).toContain('Clear cubes');
            expect(solution.match(/aria-pressed="true"/g)).toHaveLength(data.occupiedCells.length);
        } else {
            expect(question).toContain('data-role="unit-cube-part"');
            expect(question).toContain('Use identical physical unit cubes.');
        }
        expect(solution.match(/data-filled="true"/g)).toHaveLength(data.occupiedCells.length);
        expect(solution).toContain('data-cell="1/1/1" data-filled="true"');
        expect(solution).toContain('data-role="completed-filled-solid"');
    });

    it('rejects a virtual cube workspace attached to frame geometry', () => {
        const {data} = generator.generate({parts: 'boundary'});
        expect(() => render(data, 'virtual-cubes', false)).toThrow('The supplied parts and medium must assemble this complete solid.');
    });
});

it('reserves an explicit general prism request for the separate dimensioned construction task', () => {
    const rule = spec.compatibility!.find(rule => rule.id === 'keep-given-parts-construction-scoped-to-boxes-and-cubes')!;
    const allows = (...target: string[]) => rule.predicate({has: (_, label) => target.includes(label), exact: (_, label) => target.includes(label)});
    expect(allows(Area.Prism)).toBe(false);
    expect(allows(Area.Cube)).toBe(true);
    expect(allows(Area.RectangularPrism)).toBe(true);
    expect(allows()).toBe(true);
});
