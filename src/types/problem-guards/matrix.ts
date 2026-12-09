import type {KeyedMatrix, Matrix, MatrixEntrywiseProblem, MatrixIndexedProblem, MatrixIndexChange, MatrixScalarProblem} from '../matrix-problems.ts';
import {isDenseArray, isRecord, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

export function isIntegerMatrix(value: unknown): value is Matrix {
    if (!isDenseArray(value) || !value.length || !isDenseArray(value[0]) || !value[0].length) return false;
    const width = value[0].length;
    return value.every(row => isDenseArray(row) && row.length === width && row.every(isSafeInteger));
}
const keys = (v: unknown): v is string[] => isDenseArray(v) && v.every(isTrimmedNonemptyString) && new Set(v).size === v.length;
const index = (v: unknown, length: number): v is number => isSafeInteger(v) && v >= 0 && v < length;
const sameShape = (a: Matrix, b: Matrix) => a.length === b.length && a[0]!.length === b[0]!.length;
const same = <T>(a: readonly T[], b: readonly T[]) => a.length === b.length && a.every((v, i) => v === b[i]);
function keyed(v: unknown): v is KeyedMatrix {
    return isRecord(v) && keys(v.rows) && keys(v.columns) && isIntegerMatrix(v.entries)
        && v.entries.length === v.rows.length && v.entries[0]!.length === v.columns.length;
}
export function isMatrixEntrywiseProblem(v: unknown): v is MatrixEntrywiseProblem {
    if (!isRecord(v) || v.kind !== 'matrix-entrywise-pair' || (v.operation !== 'add' && v.operation !== 'subtract')
        || !isIntegerMatrix(v.left) || !isIntegerMatrix(v.right) || !isIntegerMatrix(v.result)
        || !sameShape(v.left, v.right) || !sameShape(v.left, v.result)) return false;
    const {left, right, result, operation} = v;
    return (v.profile === 'column-vector' ? left[0]!.length === 1 : v.profile === 'matrix' && left[0]!.length > 1)
        && left.every((row, i) => row.every((x, j) => result[i]![j] === (operation === 'add' ? x + right[i]![j]! : x - right[i]![j]!)));
}
export function isMatrixScalarProblem(v: unknown): v is MatrixScalarProblem {
    if (!isRecord(v) || v.kind !== 'matrix-scalar-multiple' || !isSafeInteger(v.scalar) || !keyed(v.payoffs)
        || !isIntegerMatrix(v.result) || !sameShape(v.payoffs.entries, v.result)) return false;
    const {scalar, result} = v;
    return v.payoffs.entries.every((row, i) => row.every((x, j) => result[i]![j] === scalar * x));
}
function isChange(v: unknown, s: KeyedMatrix): v is MatrixIndexChange {
    if (!isRecord(v)) return false;
    if (v.kind === 'replace') return index(v.row, s.rows.length) && index(v.column, s.columns.length) && isSafeInteger(v.value)
        && v.value !== s.entries[v.row]![v.column];
    const order = (ids: unknown, n: number): ids is number[] => isDenseArray(ids) && ids.length > 0
        && ids.every(i => index(i, n)) && new Set(ids).size === ids.length;
    if (!order(v.rows, s.rows.length) || !order(v.columns, s.columns.length)) return false;
    if (v.kind === 'select') return v.rows.length < s.rows.length || v.columns.length < s.columns.length;
    return v.kind === 'reorder' && v.rows.length === s.rows.length && v.columns.length === s.columns.length
        && (v.rows.some((n, i) => n !== i) || v.columns.some((n, i) => n !== i));
}
export function changedMatrix(s: KeyedMatrix, c: MatrixIndexChange): KeyedMatrix {
    if (c.kind === 'replace') return {...s, entries: s.entries.map((row, i) => row.map((x, j) => i === c.row && j === c.column ? c.value : x))};
    return {rows: c.rows.map(i => s.rows[i]!), columns: c.columns.map(j => s.columns[j]!),
        entries: c.rows.map(i => c.columns.map(j => s.entries[i]![j]!))};
}
export function isMatrixIndexedProblem(v: unknown): v is MatrixIndexedProblem {
    if (!isRecord(v) || v.kind !== 'matrix-indexed-data' || !['inventory', 'payoff', 'network'].includes(String(v.context))
        || !keyed(v.source) || !keyed(v.result) || !isChange(v.change, v.source) || !isDenseArray(v.records) || !isDenseArray(v.edges)) return false;
    const {source, result, records, edges} = v;
    const recordKeys = new Set<string>();
    if (!records.every(r => {
        if (!isRecord(r) || !index(r.row, source.rows.length) || !index(r.column, source.columns.length) || r.value !== source.entries[r.row]![r.column]) return false;
        recordKeys.add(`${r.row},${r.column}`);
        return true;
    }) || recordKeys.size !== source.rows.length * source.columns.length || recordKeys.size !== records.length) return false;
    if (v.context === 'network') {
        if (!same(source.rows, source.columns)) return false;
        if (v.change.kind === 'replace' && (v.change.row === v.change.column || (v.change.value !== 0 && v.change.value !== 1))) return false;
        const adjacency = source.entries.map(row => row.map(() => 0));
        if (!edges.every(e => {
            if (!isRecord(e) || !index(e.from, adjacency.length) || !index(e.to, adjacency.length) || e.from === e.to || adjacency[e.from]![e.to]) return false;
            adjacency[e.from]![e.to] = 1;
            return true;
        }) || !adjacency.every((row, i) => same(row, source.entries[i]!))) return false;
    } else if (edges.length > 0) return false;
    const expected = changedMatrix(source, v.change);
    return same(expected.rows, result.rows) && same(expected.columns, result.columns) && expected.entries.every((row, i) => same(row, result.entries[i]!));
}
