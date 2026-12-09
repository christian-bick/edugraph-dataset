import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import type {IntegerMatrix} from '../../../types/square-matrix-problems.ts';
import {isSquareMatrixInvertibility} from '../../../types/problem-guards/square-matrix.ts';
import {SquareMatrixInvertibilityGenerator} from './generator.ts';

const generator = new SquareMatrixInvertibilityGenerator();
/** Leibniz's permutation formula checks the independent cofactor implementation. */
function determinant(a: IntegerMatrix, columns: number[] = []): number {
    if (columns.length === a.length) {
        const inversions = columns.reduce((count, j, i) => count + columns.slice(0,i).filter(k => k > j).length, 0);
        return columns.reduce((p, j, i) => p * a[i]![j]!, inversions % 2 ? -1 : 1);
    }
    return a.reduce((sum, _, j) => columns.includes(j) ? sum : sum + determinant(a,[...columns,j]), 0);
}
function checkDot(a: readonly number[], b: readonly AlgebraicScalar[], expected: number) {
    const denominator = b.reduce((product, v) => product * BigInt(v.denominator), 1n);
    const numerator = b.reduce((sum,v,i) => sum + BigInt(a[i]!) * BigInt(v.numerator) * (denominator/BigInt(v.denominator)), 0n);
    expect(numerator).toBe(BigInt(expected) * denominator);
}
it('checks every order, both null and inverse cases, determinant signs and exact two-sided products', () => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 120; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        expect(isSquareMatrixInvertibility(data)).toBe(true);
        setSeed(seed);
        expect(generator.generate({}).data).toEqual(data);
        expect(data.twoByTwo.entries).toHaveLength(2);
        for (const a of [data.twoByTwo,data.higherOrder]) {
            const m = a.entries, order = m.length;
            cases.add(order + '-' + a.kind);
            expect(a.determinant).toBe(determinant(m));
            if (a.kind === 'singular') {
                expect(a.determinant).toBe(0);
                expect(a.nullVector.some(x => x !== 0)).toBe(true);
                expect(m.map(row => row.reduce((sum, e, i) => sum + e * a.nullVector[i]!, 0))).toEqual(Array(order).fill(0));
            } else {
                cases.add(a.determinant > 0 ? 'positive' : 'negative');
                if (a.inverse.flat().some(v => v.denominator > 1)) cases.add('fraction');
                for (let i = 0; i < order; i++) for (let j = 0; j < order; j++) {
                    const expected = i === j ? 1 : 0;
                    checkDot(m[i]!, a.inverse.map(row => row[j]!), expected);
                    checkDot(m.map(row => row[j]!), a.inverse[i]!, expected);
                    for (const product of [a.leftIdentity,a.rightIdentity]) expect(product[i]![j]).toEqual({numerator: expected,denominator: 1});
                }
            }
        }
    }
    for (const order of [2,3,4]) for (const kind of ['invertible','singular']) expect(cases.has(order+'-'+kind)).toBe(true);
    for (const flag of ['positive','negative','fraction']) expect(cases.has(flag)).toBe(true);
});
it('rejects a missing configuration', () => expect(() => generator.generate(null as never)).toThrow('square-matrix-invertibility'));
