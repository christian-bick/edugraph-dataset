import {describe, expect, it} from 'vitest';
import {fractionRectangleCandidates, rectangleAreaProblem, rectangleLatticeProblem, rectangleTilingProblem} from './rectangle-area-domain.ts';

describe('rectangle native domain and quantity contracts', () => {
    it('retains all 318 ordered unreduced native candidates with their original caps', () => {
        expect(fractionRectangleCandidates).toHaveLength(318);
        expect(new Set(fractionRectangleCandidates.map(c => JSON.stringify([c.length, c.width]))).size).toBe(318);
        const reduced = fractionRectangleCandidates.map(c => `${c.length.numerator / c.length.denominator}:${c.width.numerator / c.width.denominator}`);
        expect(new Set(reduced).size).toBeLessThan(318);
        for (const c of fractionRectangleCandidates) {
            expect(c.length.numerator * c.width.denominator).not.toBe(c.width.numerator * c.length.denominator);
            expect(c.rows * c.columns).toBeLessThanOrEqual(64);
            expect(Math.max(c.rows, c.columns)).toBeLessThanOrEqual(10);
            expect(c.partitionDenominator).toBeLessThanOrEqual(12);
            expect(c.columns / c.partitionDenominator).toBeCloseTo(c.length.numerator / c.length.denominator);
            expect(c.rows / c.partitionDenominator).toBeCloseTo(c.width.numerator / c.width.denominator);
        }
    });
    it('supplies only each relation’s canonical evidence and the exact unreduced side product', () => {
        for (const c of fractionRectangleCandidates) {
            const product = rectangleAreaProblem(c), lattice = rectangleLatticeProblem(c), proof = rectangleTilingProblem(c);
            expect(product).not.toHaveProperty('tileGrid'); expect(product).not.toHaveProperty('lattice');
            expect(lattice).not.toHaveProperty('tileGrid'); expect(lattice).not.toHaveProperty('tileProof');
            expect(product.areaSquareUnits).toEqual({numerator: c.length.numerator * c.width.numerator,
                denominator: c.length.denominator * c.width.denominator});
            expect(lattice.areaSquareUnits).toEqual(product.areaSquareUnits);
            expect(lattice.lattice.step).toEqual({numerator: 1, denominator: c.partitionDenominator});
            expect(proof.tileProof.sideProductAreaSquareUnits).toEqual(product.areaSquareUnits);
            const g = proof.tileGrid, p = proof.tileProof;
            expect(g.cells).toEqual(Array.from({length: c.rows}, (_, row) =>
                Array.from({length: c.columns}, (_, column) => ({row, column}))).flat());
            expect(p.oneRowAreaSquareUnits).toEqual({numerator: c.columns, denominator: c.partitionDenominator ** 2});
            expect(p.countedAreaSquareUnits.numerator * product.areaSquareUnits.denominator)
                .toBe(product.areaSquareUnits.numerator * p.countedAreaSquareUnits.denominator);
        }
    });
});
