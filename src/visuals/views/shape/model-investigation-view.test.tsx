import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {ShapeModelDissectionGenerator} from '../../../generators/shape/shape-model-dissection/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ShapeModelDissectionProblem} from '../../../types/shape-model-dissection.ts';
import type {ShapeExamineModelViewConfig} from './shape-examine-model/spec.ts';
import {ShapeExamineModelCore} from './shape-examine-model/view.tsx';

const generator = new ShapeModelDissectionGenerator();
const viewId = 'shape-examine-model';

function render(data: ShapeModelDissectionProblem, material: ShapeExamineModelViewConfig['material'], solution = false) {
    return renderToStaticMarkup(<ShapeExamineModelCore config={{material}}
        payload={{viewId, problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 3, isSolutionView: solution}} />);
}

function inventory(model: ShapeModelDissectionProblem['model']) {
    setSeed(3);
    return generator.generate({model}).data;
}

function roleCount(html: string, role: string) {
    return html.split(`data-role="${role}"`).length - 1;
}

it.each([
    ['tiles', 'pattern-blocks', 'assembled-tiles', 'separated-tile', 'matching-tile-edge'],
    ['tiles', 'digital-tool', 'assembled-tiles', 'separated-tile', 'matching-tile-edge'],
    ['cubes', 'physical-cubes', 'assembled-cubes', 'separated-cube', 'matching-cube-face'],
    ['cubes', 'digital-tool', 'assembled-cubes', 'separated-cube', 'matching-cube-face'],
    ['boundary', 'geometric-net', 'assembled-box', 'separated-face', 'matching-face-edge'],
    ['boundary', 'geometry-sticks', 'assembled-sticks', 'separated-stick', 'matching-stick-end']
] as const)('shows which %s meet in the %s investigation', (model, medium, assembled, separated, matched) => {
    const data = inventory(model);
    const question = render(data, medium);
    const solution = render(data, medium, true);
    const count = data.model === 'tiles' ? data.tiles.length : data.model === 'cubes' ? data.occupiedCells.length
        : medium === 'geometric-net' ? data.polyhedron.net.faces.length : data.polyhedron.solid.edges.length;

    for (const html of [question, solution]) {
        expect(roleCount(html, assembled)).toBe(1);
        expect(roleCount(html, 'assembled-contact')).toBe(1);
        expect(roleCount(html, 'investigation-net')).toBe(Number(medium === 'geometric-net'));
    }
    expect(question).toContain('the pieces that meet at the mark and explain how they touch.');
    expect(roleCount(question, 'separated-parts')).toBe(0);
    expect(roleCount(question, matched)).toBe(0);
    expect(roleCount(question, 'contact-explanation')).toBe(0);
    expect(roleCount(solution, 'separated-parts')).toBe(1);
    expect(roleCount(solution, separated)).toBe(count);
    expect(roleCount(solution, matched)).toBe(medium === 'geometry-sticks' ? 3 : 2);
    expect(roleCount(solution, 'contact-explanation')).toBe(1);
    if (data.model === 'cubes') {
        expect(solution).toContain('shared an entire square face');
        expect(solution).toContain('data-contact-side="positive"');
        expect(solution).toContain('data-contact-side="negative"');
        expect(roleCount(solution, 'separated-cube-layer')).toBe(data.side);
    }
    if (data.model === 'boundary' && medium === 'geometric-net') {
        const [first, second] = data.faceContact.incidences;
        expect(solution).toContain(`The ${first.faceId} and ${second.faceId} faces shared the marked edge`);
    }
});

it('shows static assembled and separated views in the digital workspace', () => {
    const data = inventory('tiles');
    const question = render(data, 'digital-tool');
    const solution = render(data, 'digital-tool', true);
    expect(question).toContain('data-role="investigation-workspace"');
    expect(question).toContain('Predict what the Separate parts tool will reveal');
    expect(question).toContain('Original model with marked join');
    expect(question).toContain('Assembled view');
    expect(solution).toContain('Assembled and separated views');
    expect(solution).toContain('Separated model displayed');
    expect(question + solution).not.toContain('<button');
    const physical = render(data, 'pattern-blocks');
    expect(physical).not.toContain('investigation-workspace');
    expect(physical).not.toContain('Separate parts tool');
});

it('rejects a material that cannot show the supplied inventory', () => {
    expect(() => render(inventory('cubes'), 'geometric-net')).toThrow('exact geometric contact');
    expect(() => render(inventory('boundary'), 'digital-tool')).toThrow('exact geometric contact');
});
