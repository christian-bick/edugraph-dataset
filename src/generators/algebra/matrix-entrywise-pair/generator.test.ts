import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isMatrixEntrywiseProblem} from '../../../types/problem-guards/matrix.ts';
import {MatrixEntrywisePairGenerator} from './generator.ts';

const generator = new MatrixEntrywisePairGenerator();
describe('ordered entrywise operations', () => {
    it.each(['column-vector', 'matrix'] as const)('computes both scalar operations in every coordinate of the %s profile', profile => {
        const shapes = new Set<string>();
        let negative = false, withZero = false, withoutZero = false;
        for (const operation of ['add', 'subtract'] as const) for (let seed = 0; seed < 40; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile, operation});
            expect(isMatrixEntrywiseProblem(data)).toBe(true);
            const w = data.left[0]!.length;
            expect(w === 1).toBe(profile === 'column-vector');
            shapes.add(`${data.left.length}×${w}`);
            const values = [...data.left.flat(), ...data.right.flat()];
            negative ||= values.some(x => x < 0);
            withZero ||= values.includes(0);
            withoutZero ||= !values.includes(0);
            expect(data.result).toEqual(data.left.map((row, i) => row.map((x, j) => x + (operation === 'add' ? 1 : -1) * data.right[i]![j]!)));
        }
        expect(shapes.size).toBe(profile === 'matrix' ? 4 : 2);
        expect([negative, withZero, withoutZero]).toEqual([true, true, true]);
    });
    it('rejects unknown profiles, operations and mismatched shapes', () => {
        expect(() => generator.generate({profile: 'matrix', operation: 'multiply'} as never)).toThrow('entrywise');
        expect(() => generator.generate({profile: 'row', operation: 'add'} as never)).toThrow('entrywise');
        const {data} = generator.generate({profile: 'matrix', operation: 'add'});
        expect(isMatrixEntrywiseProblem({...data, right: [[1]]})).toBe(false);
    });
});
