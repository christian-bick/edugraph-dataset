import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {createUnitCubePacking} from '../../../../generators/measurement/unit-cube-packing.ts';
import type {UnitCubeVolumePairProblem} from '../../../../types/problems.ts';
import {CompareCubeVolumesCore} from './view.tsx';

const first = createUnitCubePacking({columns: 2, rows: 3, layers: 2}, 'generic', true);
const second = createUnitCubePacking({columns: 4, rows: 3, layers: 1}, 'generic', true);
const third = createUnitCubePacking({columns: 4, rows: 2, layers: 2}, 'generic', true);
const draw: UnitCubeVolumePairProblem = {kind: 'unit-cube-volume-pair', packings: [first, second], relation: 'equal'};

function render(isSolutionView: boolean, data = draw): string {
    return renderToStaticMarkup(<CompareCubeVolumesCore config={{}} payload={{
        viewId: 'compare-cube-volumes', problem: {type: 'measurement', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('compare cube volumes view', () => {
    it('makes all cubes countable without supplying either answer', () => {
        const question = render(false);
        expect(question.match(/data-unit-cell=/g)).toHaveLength(24);
        expect(question.match(/Assembled solid with unit-cube seams/g)).toHaveLength(2);
        expect(question).not.toContain('data-cube-ordinal');
        expect(question).not.toContain('volume-comparison');
    });

    it('identifies equal and unequal volumes in the same unit', () => {
        expect(render(true)).toContain('12 cubic units = 12 cubic units');
        expect(render(true, {...draw, packings: [third, first], relation: 'greater'})).toContain('16 cubic units &gt; 12 cubic units');
        expect(render(true, {...draw, packings: [first, third], relation: 'less'})).toContain('Solid B has the greater volume.');
    });

    it('rejects missing cubes and a relation that disagrees with the given volumes', () => {
        expect(() => render(true, {...draw, relation: 'greater'})).toThrow('Expected a correct comparison');
        expect(() => render(true, {...draw, packings: [first, {...second, occupiedCells: []}]})).toThrow('Expected two complete');
    });
});
