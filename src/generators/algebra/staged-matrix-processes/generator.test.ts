import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {integerMatrixAsExact} from '../../../types/problem-guards/matrix-linear-system.ts';
import {multiplyExactMatrices} from '../../../types/problem-guards/square-matrix.ts';
import {isStagedMatrixProcessProblem} from '../../../types/problem-guards/staged-matrix-process.ts';
import {StagedMatrixProcessesGenerator} from './generator.ts';

const generator = new StagedMatrixProcessesGenerator();

describe('staged matrix processes', () => {
    it('produces varied conformable requirements and exact row-column quantities', () => {
        const products = new Set<string>();
        const contexts = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile: 'composition'});
            expect(isStagedMatrixProcessProblem(data)).toBe(true);
            expect(data.kind).toBe('matrix-process-composition');
            if (data.kind !== 'matrix-process-composition') throw new Error('Expected requirements data.');
            const {left, right, terms, result} = data.requirements;
            expect(left.map(row => row.length)).toEqual([3, 3]);
            expect(right.map(row => row.length)).toEqual([3, 3, 3]);
            const [i, j] = data.focus;
            expect(terms[i]![j]).toEqual(left[i]!.map((n, k) => n * right[k]![j]!));
            expect(result[i]![j]).toBe(terms[i]![j]!.reduce((sum, n) => sum + n, 0));
            products.add(JSON.stringify(result));
            contexts.add(data.context);
            expect(isStagedMatrixProcessProblem({...data, requirements: {...data.requirements, result: []}})).toBe(false);
        }
        expect(products.size).toBeGreaterThan(70);
        expect(contexts.size).toBe(2);
    });

    it('recovers original positive counts by left-multiplying the output column', () => {
        const determinants = new Set<number>();
        const contexts = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile: 'reversal'});
            expect(isStagedMatrixProcessProblem(data)).toBe(true);
            if (data.kind !== 'matrix-process-reversal') throw new Error('Expected reversible process data.');
            expect(data.determinant).not.toBe(0);
            determinants.add(data.determinant);
            contexts.add(data.context);
            expect(multiplyExactMatrices(data.inverse, integerMatrixAsExact(data.output))).toEqual(integerMatrixAsExact(data.input));
            expect(isStagedMatrixProcessProblem({...data, inverse: data.output})).toBe(false);
            expect(isStagedMatrixProcessProblem({...data, forward: [[1, 2], [2, 4]]})).toBe(false);
        }
        expect(determinants.size).toBe(4);
        expect(contexts.size).toBe(2);
    });

    it('rejects invalid mode declarations', () => {
        expect(() => generator.generate({} as never)).toThrow();
        expect(() => generator.generate({profile: 'mixed'} as never)).toThrow();
    });
});
