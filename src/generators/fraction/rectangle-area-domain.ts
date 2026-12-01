import type {FractionRectangleAreaRational, FractionRectangleProduct, FractionRectangleAreaProblem,
    FractionRectangleLatticeProductProblem, FractionRectangleTilingProblem} from '../../types/problems.ts';

export type FractionRectangleCandidate = Readonly<{
    length: FractionRectangleAreaRational;
    width: FractionRectangleAreaRational;
    partitionDenominator: number;
    rows: number;
    columns: number;
}>;

const denominators = [2, 3, 4, 5, 6] as const;
const gcd = (left: number, right: number): number => {
    while (right !== 0) [left, right] = [right, left % right];
    return left;
};

export const rectangleRational = (numerator: number, denominator: number): FractionRectangleAreaRational =>
    ({numerator, denominator});

const sides = denominators.flatMap(denominator =>
    Array.from({length: 2 * denominator - 1}, (_, index) => index + 1)
        .filter(numerator => numerator % denominator !== 0)
        .map(numerator => rectangleRational(numerator, denominator)));

/**
 * The original 318 ordered, unreduced candidates. Equal rational representations
 * retain their separate native occurrences; partitioning must never deduplicate them.
 */
export const fractionRectangleCandidates: readonly FractionRectangleCandidate[] = sides.flatMap(length =>
    sides.flatMap(width => {
        if (length.numerator * width.denominator === width.numerator * length.denominator) return [];
        const partitionDenominator = length.denominator / gcd(length.denominator, width.denominator)
            * width.denominator;
        const columns = length.numerator * (partitionDenominator / length.denominator);
        const rows = width.numerator * (partitionDenominator / width.denominator);
        if (partitionDenominator > 12 || columns > 10 || rows > 10 || columns * rows > 64) return [];
        return [{length, width, partitionDenominator, rows, columns}];
    }));

export const rectangleProduct = (candidate: FractionRectangleCandidate): FractionRectangleProduct => ({
    linearUnit: 'unit', squareUnit: 'square-unit',
    outerRectangle: {length: candidate.length, width: candidate.width},
    areaSquareUnits: rectangleRational(candidate.length.numerator * candidate.width.numerator,
        candidate.length.denominator * candidate.width.denominator)
});

export const rectangleAreaProblem = (candidate: FractionRectangleCandidate): FractionRectangleAreaProblem =>
    ({kind: 'fraction-rectangle-area', ...rectangleProduct(candidate)});

export const rectangleLatticeProblem = (candidate: FractionRectangleCandidate): FractionRectangleLatticeProductProblem => ({
    kind: 'fraction-rectangle-lattice-product', ...rectangleProduct(candidate),
    lattice: {step: rectangleRational(1, candidate.partitionDenominator),
        partitionDenominator: candidate.partitionDenominator, rows: candidate.rows, columns: candidate.columns}
});

export function rectangleTilingProblem(candidate: FractionRectangleCandidate): FractionRectangleTilingProblem {
    const {partitionDenominator: L, rows, columns} = candidate;
    const product = rectangleProduct(candidate), tileCount = rows * columns;
    const tileAreaSquareUnits = rectangleRational(1, L * L);
    const countedAreaSquareUnits = rectangleRational(tileCount, L * L);
    return {
        kind: 'fraction-rectangle-tiling', ...product,
        tileGrid: {partitionDenominator: L,
            squareTile: {side: rectangleRational(1, L), areaSquareUnits: tileAreaSquareUnits},
            rows, columns, tileCount,
            cells: Array.from({length: rows}, (_, row) =>
                Array.from({length: columns}, (_, column) => ({row, column}))).flat(),
            tiledAreaSquareUnits: countedAreaSquareUnits},
        tileProof: {tileCount, tileAreaSquareUnits,
            oneRowAreaSquareUnits: rectangleRational(columns, L * L), countedAreaSquareUnits,
            sideProductAreaSquareUnits: product.areaSquareUnits}
    };
}
