import {randomInteger} from '../ratio/helpers.ts';

export function frequencyCounts(values: readonly number[]): readonly (readonly [number, number])[] {
    const counts = new Map<number, number>();
    for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
    return [...counts].sort(([a], [b]) => a - b);
}
/** Partial Fisher–Yates samples a uniform fixed-size treatment group without replacement. */
export function treatmentAllocation(size: number): number[] {
    const ids = Array.from({length: 2 * size}, (_, i) => i);
    for (let i = 0; i < size; i++) {
        const j = randomInteger(i, ids.length - 1);
        [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    }
    return ids.slice(0, size).sort((a, b) => a - b);
}
