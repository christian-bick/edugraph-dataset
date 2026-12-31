import {operandWidthLabels} from '../../operand-width-labels.ts';
import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {buildFlexibleStrategy, flexibleStrategyRows, type FlexibleStrategy, type StrategyRow} from './domain.ts';

function inputs(strategy: FlexibleStrategy, anchor: number, tail: number) {
    const {leftOperand, rightOperand, steps} = buildFlexibleStrategy(strategy, anchor, tail);
    return [[leftOperand, rightOperand], ...steps.map(step => step.kind === 'decomposition'
        ? step.parts : [step.leftOperand, step.rightOperand])];
}

/** Every input is constant or rises by one per tail. Near doubles only swap the original pair.
 * Split at decimal boundaries so the proof's width sets are constant throughout each interval. */
function partition(strategy: FlexibleStrategy, rows: readonly StrategyRow[]) {
    const groups = new Map<string, {labels: string[]; rows: StrategyRow[]; mass: number}>();
    let total = 0;
    for (const row of rows) {
        const {anchor, minimum, maximum, weight} = row;
        total += weight;
        const cuts = new Set([minimum, maximum + 1]);
        const last = inputs(strategy, anchor, maximum).flat();
        inputs(strategy, anchor, minimum).flat().forEach((value, i) => {
            for (const boundary of [10, 100]) {
                if (value < boundary && boundary <= last[i]!) cuts.add(minimum + boundary - value);
            }
        });
        const sorted = [...cuts].sort((a, b) => a - b);
        for (let i = 1; i < sorted.length; i++) {
            const start = sorted[i - 1]!, end = sorted[i]! - 1;
            const labels = operandWidthLabels(...inputs(strategy, anchor, start));
            const key = labels.join('|');
            const group = groups.get(key) ?? {labels, rows: [], mass: 0};
            const mass = weight * (end - start + 1) / (maximum - minimum + 1);
            group.rows.push({anchor, minimum: start, maximum: end, weight: mass});
            group.mass += mass;
            groups.set(key, group);
        }
    }
    return [...groups.values()].map(({labels, rows, mass}) => ({labels, rows, weight: mass / total}));
}

const partitions = new WeakMap<readonly StrategyRow[], ReturnType<typeof partition>>();

/** The canonical row arrays are cached per strategy and range. Configurations need only the group index. */
export function strategyWidthGroups(strategy: FlexibleStrategy, range: CanonicalNumericRange) {
    const rows = flexibleStrategyRows(strategy, range);
    if (!partitions.has(rows)) partitions.set(rows, partition(strategy, rows));
    return partitions.get(rows)!;
}
