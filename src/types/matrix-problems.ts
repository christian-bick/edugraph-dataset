/** Rectangular entries, in row-major order. */
export type Matrix<T = number> = readonly (readonly T[])[];
export type KeyedMatrix = Readonly<{rows: readonly string[]; columns: readonly string[]; entries: Matrix}>;
export type MatrixEntrywiseProblem = Readonly<{
    kind: 'matrix-entrywise-pair';
    profile: 'column-vector' | 'matrix';
    operation: 'add' | 'subtract';
    left: Matrix;
    right: Matrix;
    result: Matrix;
}>;
export type MatrixScalarProblem = Readonly<{kind: 'matrix-scalar-multiple'; scalar: number; payoffs: KeyedMatrix; result: Matrix}>;
export type MatrixIndexChange =
    | Readonly<{kind: 'replace'; row: number; column: number; value: number}>
    | Readonly<{kind: 'select' | 'reorder'; rows: readonly number[]; columns: readonly number[]}>;
export type MatrixIndexedProblem = Readonly<{
    kind: 'matrix-indexed-data';
    context: 'inventory' | 'payoff' | 'network';
    source: KeyedMatrix;
    records: readonly Readonly<{row: number; column: number; value: number}>[];
    edges: readonly Readonly<{from: number; to: number}>[];
    change: MatrixIndexChange;
    result: KeyedMatrix;
}>;
