import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isMatrixScalarProblem} from '../../../types/problem-guards/matrix.ts';
import {MatrixScalarMultipleGenerator} from './generator.ts';

it('scales all signed payoffs including zero multipliers, preserving non-square arrangement and indexed roles', () => {
    const factors = new Set<number>(), shapes = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = new MatrixScalarMultipleGenerator().generate({});
        expect(isMatrixScalarProblem(data)).toBe(true);
        factors.add(data.scalar);
        shapes.add(`${data.payoffs.rows.length}×${data.payoffs.columns.length}`);
        data.payoffs.entries.forEach((row, i) => row.forEach((x, j) => expect(data.result[i]![j]).toBe(data.scalar * x || 0)));
        expect(isMatrixScalarProblem({...data, result: [[999]]})).toBe(false);
    }
    expect(factors).toEqual(new Set([-3, -2, 0, 2, 3]));
    expect(shapes.size).toBe(4);
});
