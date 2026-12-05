import {Scope} from 'edugraph-ts';
import type {NumberPartition} from './candidate-number-partition.ts';

export function partitionNumberDomain<Shape extends string, Row extends {readonly weight: number}>(
    shape: Shape, upper: number, rows: readonly Row[], labelsFor: (row: Row) => readonly string[],
    shapeLabels: readonly string[], rangeCount: number
) {
    const groups = new Map<string, {labels: string[]; candidateIndices: number[]; weight: number}>();
    let total = 0;
    for (const [index, row] of rows.entries()) {
        const labels = [...new Set([...shapeLabels, Scope[`NumbersSmaller${upper}` as keyof typeof Scope], ...labelsFor(row)])].sort();
        const key = labels.join('|');
        const group = groups.get(key) ?? {labels, candidateIndices: [], weight: 0};
        group.candidateIndices.push(index);
        group.weight += row.weight;
        total += row.weight;
        groups.set(key, group);
    }
    return [...groups.values()].map(({labels, candidateIndices, weight}) => ({
        labels, value: {shape, upper, candidateIndices} as NumberPartition<Shape>, mass: weight / total / rangeCount
    }));
}
