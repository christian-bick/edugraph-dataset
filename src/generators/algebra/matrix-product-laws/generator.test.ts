import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {Matrix} from '../../../types/matrix-problems.ts';
import {integerMatrixProduct} from '../../../types/matrix-product-arithmetic.ts';
import {isMatrixProductLawProblem, matrixLawEvidence} from '../../../types/problem-guards/matrix-product-law.ts';
import {MatrixProductLawsGenerator} from './generator.ts';

const generator = new MatrixProductLawsGenerator();
const at = (a: Matrix, b: Matrix, i: number, j: number) => (a[i]![0]! * b[0]![j]! + a[i]![1]! * b[1]![j]!) || 0;
const example = [[[1, 2], [0, 1]], [[0, 1], [1, 0]], [[1, -1], [2, 1]]] as const;
describe('square matrix product law evidence', () => {
    it.each(['refutation', 'associativity', 'distributivity'] as const)('certifies AB ≠ BA and both equivalent expressions on %s draws', profile => {
        const kinds = new Set<string>(), differingCells = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isMatrixProductLawProblem(data)).toBe(true);
            const {row, column} = data.mismatch;
            differingCells.add(`${row},${column}`);
            expect(data.ab[row]![column]).toBe(at(data.a, data.b, row, column));
            expect(data.ba[row]![column]).toBe(at(data.b, data.a, row, column));
            expect(data.ab[row]![column]).not.toBe(data.ba[row]![column]);
            kinds.add(data.identity.kind);
            const work = data.identity;
            if (work.kind === 'associativity') expect(work.regroupedLeft).toEqual(work.regroupedRight);
            else expect(work.factoredResult).toEqual(work.expandedResult);
        }
        expect(differingCells.size).toBeGreaterThan(1);
        expect(kinds).toEqual(new Set(profile === 'associativity' ? ['associativity'] : profile === 'distributivity'
            ? ['left-distributivity', 'right-distributivity'] : ['associativity', 'left-distributivity', 'right-distributivity']));
    });

    it('gets different left and right expansions for a noncommuting triple and preserves factor order', () => {
        const [a, b, c] = example;
        const assoc = matrixLawEvidence(a, b, c, 'associativity');
        expect(assoc.ab).toEqual([[2, 1], [1, 0]]);
        expect(assoc.ba).toEqual([[0, 1], [1, 2]]);
        expect(assoc.identity).toEqual({kind: 'associativity', bc: [[2, 1], [1, -1]], regroupedLeft: [[4, -1], [1, -1]], regroupedRight: [[4, -1], [1, -1]]});
        expect(matrixLawEvidence(a, b, c, 'left-distributivity').identity).toMatchObject({factoredResult: [[7, 2], [3, 1]], expandedResult: [[7, 2], [3, 1]]});
        expect(matrixLawEvidence(a, b, c, 'right-distributivity').identity).toMatchObject({factoredResult: [[7, 2], [3, 0]], expandedResult: [[7, 2], [3, 0]]});
        expect(isMatrixProductLawProblem({...assoc, mismatch: {row: 0, column: 1}})).toBe(false);
    });
    it('rejects commuting examples, malformed shapes and unknown profiles', () => {
        expect(() => matrixLawEvidence(example[0], example[0], example[2], 'associativity')).toThrow('cannot refute');
        expect(() => matrixLawEvidence([[1]], example[1], example[2], 'associativity')).toThrow('same-size');
        expect(() => generator.generate({profile: 'invalid'} as never)).toThrow('matrix-law profile');
    });
    it('computes rectangular integer dot products with exact accumulation and rejects unsafe results', () => {
        const m = Number.MAX_SAFE_INTEGER;
        expect(integerMatrixProduct([[m, m, -m]], [[1], [1], [1]]).result).toEqual([[m]]);
        expect(integerMatrixProduct([[2, 3]], [[-1, 2], [4, 0]])).toMatchObject({terms: [[[-2, 12], [4, 0]]], result: [[10, 4]]});
        expect(() => integerMatrixProduct([[1, 2]], [[1]])).toThrow('conformable');
        expect(() => integerMatrixProduct([[m]], [[2]])).toThrow('term');
        expect(() => integerMatrixProduct([[m, 1]], [[1], [1]])).toThrow('entry');
    });
});
