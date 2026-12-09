import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isMatrixSpecialElements} from '../../../types/problem-guards/matrix-special-elements.ts';
import {MatrixSpecialElementsGenerator} from './generator.ts';

const generator = new MatrixSpecialElementsGenerator();
it.each(['zero-addition','zero-product','multiplicative-identity'] as const)('checks both sides and their dimensions for %s', role => {
    let rectangular = false, differentOutputShapes = false;
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({role});
        expect(data.role).toBe(role);
        expect(isMatrixSpecialElements(data)).toBe(true);
        setSeed(seed);
        expect(generator.generate({role}).data).toEqual(data);
        const {leftAction, rightAction} = data, a = rightAction.left;
        const rows = a.length, cols = a[0]!.length;
        if (rows !== cols) rectangular = true;
        expect(leftAction.right).toEqual(a);
        expect(a[0]![0]).not.toBe(0);
        if (role === 'zero-addition') {
            for (const o of [leftAction.left,rightAction.right]) {
                expect(o).toHaveLength(rows);
                expect(o.every(row => row.length === cols && row.every(v => v === 0))).toBe(true);
            }
        } else {
            for (const p of [leftAction,rightAction]) {
                expect(p.right).toHaveLength(p.left[0]!.length);
                const expected = p.left.map(row => p.right[0]!.map((_, j) =>
                    row.reduce((sum, v, k) => sum + v * p.right[k]![j]!, 0)));
                expect(p.result).toEqual(expected);
            }
        }
        if (role === 'multiplicative-identity') {
            for (const [identity,n] of [[leftAction.left,rows],[rightAction.right,cols]] as const) {
                expect(identity).toHaveLength(n);
                expect(identity.every((row,i) => row.length === n && row.every((v,j) => v === (i === j ? 1 : 0)))).toBe(true);
            }
        }
        if (role === 'zero-product') {
            for (const p of [leftAction,rightAction]) {
                expect(p.result.every(row => row.every(v => v === 0))).toBe(true);
                expect(p.result).toHaveLength(p.left.length);
                expect(p.result[0]).toHaveLength(p.right[0]!.length);
            }
            if (leftAction.result.length !== rightAction.result.length || leftAction.result[0]!.length !== rightAction.result[0]!.length) differentOutputShapes = true;
        } else {
            expect(leftAction.result).toEqual(a);
            expect(rightAction.result).toEqual(a);
        }
    }
    expect(rectangular).toBe(true);
    if (role === 'zero-product') expect(differentOutputShapes).toBe(true);
});
it.each([{},null,{role:'association'}])('rejects invalid roles', config => {
    expect(() => generator.generate(config as never)).toThrow('matrix-special-elements');
});
