import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {isSolidModelPartsProblem} from '../../../types/problem-guards/solid-model-parts.ts';
import {SolidModelPartsGenerator} from './generator.ts';

const generator = new SolidModelPartsGenerator();
afterEach(() => vi.restoreAllMocks());

describe('finite solid model assemblies', () => {
    it('builds every boundary model with exact six-face, twelve-edge and eight-vertex incidence', () => {
        const draw = vi.spyOn(rng, 'random');
        for (let scale = 1; scale <= 3; scale++) {
            draw.mockReturnValueOnce((scale - 0.5) / 3);
            const {data} = generator.generate({parts: 'boundary'});
            expect(isSolidModelPartsProblem(data)).toBe(true);
            expect(data.construction).toBe('boundary');
            if (data.construction === 'filled') throw new Error('Expected the box geometry.');
            expect(data.bounds).toEqual({columns: 2 * scale, rows: 3 * scale, layers: 4 * scale});
            expect(data.polyhedron.solid.vertices).toHaveLength(8);
            expect(data.polyhedron.solid.edges).toHaveLength(12);
            expect(data.polyhedron.net.faces).toHaveLength(6);
            expect(data.polyhedron.net.hinges).toHaveLength(5);
            expect(data.polyhedron.net.cutSeams).toHaveLength(7);
        }
    });

    it('fills both cube sizes with every unit cube including a concealed interior cube', () => {
        const draw = vi.spyOn(rng, 'random');
        for (const [seed, side] of [[0.25, 3], [0.75, 4]] as const) {
            draw.mockReturnValueOnce(seed);
            const {data} = generator.generate({parts: 'filled'});
            expect(isSolidModelPartsProblem(data)).toBe(true);
            if (data.construction !== 'filled') throw new Error('Expected occupied cube cells.');
            expect(data.bounds).toEqual({columns: side, rows: side, layers: side});
            expect(data.occupiedCells).toHaveLength(side ** 3);
            expect(data.occupiedCells).toContainEqual({column: 1, row: 1, layer: 1});
            expect(isSolidModelPartsProblem({...data, occupiedCells: data.occupiedCells.filter((_, index) =>
                index !== side ** 2 + side + 1)})).toBe(false);
        }
    });

    it('rejects missing and unsupported model part choices', () => {
        expect(() => generator.generate({})).toThrow('Required field "parts"');
        expect(() => generator.generate({parts: 'beads'} as never)).toThrow('Choose a boundary or a complete unit-cube filling.');
    });
});
