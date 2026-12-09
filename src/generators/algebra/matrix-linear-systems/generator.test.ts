import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import {isMatrixLinearSystems} from '../../../types/problem-guards/matrix-linear-system.ts';
import {MatrixLinearSystemsGenerator} from './generator.ts';

const generator = new MatrixLinearSystemsGenerator();

/** Clear denominators independently of the generator's exact matrix multiplication. */
function checkEquation(coefficients: readonly number[], values: readonly AlgebraicScalar[], right: AlgebraicScalar) {
    const scale = values.reduce((n, v) => n * BigInt(v.denominator), BigInt(right.denominator));
    const left = coefficients.reduce((sum, c, i) => sum + BigInt(c) * BigInt(values[i]!.numerator) * (scale/BigInt(values[i]!.denominator)), 0n);
    expect(left).toBe(BigInt(right.numerator) * (scale/BigInt(right.denominator)));
}

it('draws rectangular and square systems with omitted terms, independent column order and exact invertible witnesses', () => {
    const shapes = new Set<number>(), orders = new Set<number>();
    let reordered = false, fraction = false;
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation: 'representation'});
        setSeed(seed);
        expect(generator.generate({relation: 'representation'}).data).toEqual(data);
        expect(isMatrixLinearSystems(data)).toBe(true);
        const encoding = data.encoding;
        shapes.add(Math.sign(encoding.equations.length - encoding.variables.length));
        expect(encoding.coefficients[0]).toContain(0);
        for (const [i, eq] of encoding.equations.entries()) {
            const map = new Map(eq.terms.map(t => [t.symbol,t.coefficient]));
            expect(encoding.variables.map(symbol => map.get(symbol) ?? 0)).toEqual(encoding.coefficients[i]);
            expect(eq.right).toEqual(encoding.rightHandSide[i]![0]);
            const indices = eq.terms.map(t => encoding.variables.indexOf(t.symbol));
            if (indices.some((j, k) => k > 0 && j < indices[k-1]!)) reordered = true;
        }
        expect(data.hand.solution).toHaveLength(2);
        for (const a of [data.hand, data.tool]) {
            orders.add(a.system.variables.length);
            expect(a.matrix.determinant).not.toBe(0);
            const x = a.solution.map(row => row[0]!);
            if (x.some(v => v.denominator > 1)) fraction = true;
            a.system.coefficients.forEach((row, i) => checkEquation(row, x, a.system.equations[i]!.right));
            expect(a.checkedRightHandSide).toEqual(a.system.rightHandSide);
        }
    }
    expect(shapes).toEqual(new Set([-1,0,1]));
    expect(orders).toEqual(new Set([2,3,4]));
    expect(reordered && fraction).toBe(true);
});
it('also exposes the higher-order encoding on an inverse solve draw', () => {
    const {data} = generator.generate({relation: 'inverse-system'});
    expect(data.encoding).toEqual(data.tool.system);
    expect(isMatrixLinearSystems(data)).toBe(true);
});
it.each([{}, {relation:'determinant'}, null])('rejects invalid configurations', config => {
    expect(() => generator.generate(config as never)).toThrow('matrix-linear-systems');
});
