import {describe, expect, it} from 'vitest';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {strategyWidthGroups} from './width-groups.ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {buildFlexibleStrategy, flexibleStrategyRows, type FlexibleStrategy} from './domain.ts';

const cases = [
    ['addition-make-ten', 3956], ['addition-near-doubles', 998],
    ['addition-compensation-single', 36], ['addition-compensation-multiple', 444573],
    ['subtraction-compensation-single', 36], ['subtraction-compensation-multiple', 444573],
    ['subtraction-make-ten', 81], ['subtraction-think-addition', 444609]
] as const;
const ranges = canonicalRangeProfiles.filter(({range}) => range.max <= 1000 && [0, 5].includes(range.min));

const requiredExtremes = (strategy: FlexibleStrategy, anchor: number, tail: number): [number, number] => {
    if (strategy === 'addition-near-doubles') return [1, 2 * anchor + 1];
    if (strategy === 'addition-make-ten') return [Math.min(10 - anchor, tail), 10 + tail];
    if (strategy === 'subtraction-make-ten') return [Math.min(anchor, tail, 10 - tail), 10 + anchor];
    const adjustment = 10 - anchor % 10;
    return [Math.min(anchor, adjustment, tail), anchor + adjustment + tail];
};

describe('compact flexible-strategy canonical domains', () => {
    it.each(cases)('partitions all %s frames with the conditional weight of their anchor', (strategy, count) => {
        const seen = new Uint8Array(1_000_000);
        let covered = 0;
        for (const {range} of ranges) {
            const original = flexibleStrategyRows(strategy, range);
            const total = original.reduce((sum, row) => sum + row.weight, 0);
            const groups = strategyWidthGroups(strategy, range);
            for (const group of groups) {
                expect(group.weight).toBeCloseTo(group.rows.reduce((sum, row) => sum + row.weight, 0) / total);
                for (const row of group.rows) for (const tail of [row.minimum, row.maximum]) {
                    const {leftOperand, rightOperand, steps} = buildFlexibleStrategy(strategy, row.anchor, tail);
                    expect(group.labels).toEqual(operandWidthLabels([leftOperand, rightOperand],
                        ...steps.map(step => step.kind === 'decomposition' ? step.parts : [step.leftOperand, step.rightOperand])));
                }
            }
            const rows = groups.flatMap(group => group.rows);
            for (const row of rows) {
                const tailsPerAnchor = strategy === 'addition-near-doubles' ? 2
                    : strategy === 'addition-make-ten' ? 989 : strategy === 'subtraction-make-ten' ? 9
                        : 999 - (row.anchor + 10 - row.anchor % 10);
                expect(row.weight / (row.maximum - row.minimum + 1)).toBeCloseTo(1 / tailsPerAnchor, 14);
                expect(Number.isInteger(row.anchor) && Number.isInteger(row.minimum) && Number.isInteger(row.maximum)).toBe(true);
                if (strategy === 'addition-near-doubles') {
                    expect(row.anchor >= 1 && row.anchor <= 499 && row.minimum >= 0 && row.maximum <= 1).toBe(true);
                } else if (strategy === 'addition-make-ten') {
                    expect(row.anchor >= 6 && row.anchor <= 9 && row.minimum >= 1 && row.maximum <= 989).toBe(true);
                } else if (strategy === 'subtraction-make-ten') {
                    expect(row.anchor >= 1 && row.anchor <= 9 && row.minimum >= 1 && row.maximum <= 9).toBe(true);
                } else {
                    expect(row.anchor > 0 && row.anchor % 10 !== 0 && row.minimum >= 1).toBe(true);
                    // Operand widths increase monotonically within each tail interval.
                    for (const tail of [row.minimum, row.maximum]) {
                        const left = strategy.startsWith('addition-compensation')
                            ? tail + 10 - row.anchor % 10 : row.anchor + tail;
                        const singleDigit = Math.max(left, row.anchor) < 10;
                        if (strategy.endsWith('-single')) expect(singleDigit).toBe(true);
                        if (strategy.endsWith('-multiple')) expect(singleDigit).toBe(false);
                    }
                }
                for (let tail = row.minimum; tail <= row.maximum; tail++) {
                    const index = row.anchor * 1000 + tail;
                    if (seen[index]) throw new Error(`Duplicate ${strategy} frame ${row.anchor}:${tail}.`);
                    seen[index] = 1;
                    covered++;
                    const [minimum, maximum] = requiredExtremes(strategy, row.anchor, tail);
                    const expectedUpper = [5, 10, 20, 100, 120, 1000].find(upper => maximum <= upper);
                    const expectedLower = minimum >= 5 ? 5 : 0;
                    if (range.max !== expectedUpper || range.min !== expectedLower || minimum <= 0 || maximum >= 1000) {
                        throw new Error(`Noncanonical ${strategy} frame ${row.anchor}:${tail}: ${minimum}..${maximum}.`);
                    }
                }
            }
        }
        expect(covered).toBe(count);
    });
});
