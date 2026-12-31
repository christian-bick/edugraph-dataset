import {describe, expect, it} from 'vitest';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import type {ArithmeticOperation} from '../../../types/problems.ts';
import {checkStoryWidths} from '../story-width-test-helpers.ts';
import {letterEquationDomain, letterEquationFormulas, letterEquationFrame, letterEquationQuantities, letterEquationWidths} from './domain.ts';
import {widthProfiles} from './spec.ts';

const profiles = canonicalRangeProfiles.filter(({range}) => [0, 5, 10, 20].includes(range.min));
const apply = (a: number, b: number, operation: ArithmeticOperation): number => operation === 'addition' ? a + b
    : operation === 'subtraction' ? a - b : operation === 'multiplication' ? a * b : a / b;

describe('letter-equation scalar interval mathematics', () => {
    it.each(letterEquationFormulas.map((formula, formulaIndex) => ({formula, formulaIndex})))('proves affine endpoints and both calculations for formula $formulaIndex', ({formula}) => {
        for (const {range} of profiles) {
            const domain = letterEquationDomain(formula.operations, range);
            let count = 0;
            for (const row of domain.rows) {
                const start = row.end - (row.last - row.first + 1);
                for (const index of [start, Math.floor((start + row.end - 1) / 2), row.end - 1]) {
                    const frame = letterEquationFrame(domain, formula.operations, index);
                    const values = letterEquationQuantities(frame);
                    if (values.some(value => !Number.isInteger(value) || value <= 0 || value > 999999)
                        || !hasCanonicalRangeWitness(values, range)
                        || frame.intermediate !== apply(frame.operands[0], frame.operands[1], frame.operations[0])
                        || frame.answer !== apply(frame.intermediate, frame.operands[2], frame.operations[1])) {
                        throw new Error(`Bad scalar row: ${JSON.stringify({formula: formula.operations, range, row, frame})}`);
                    }
                }
                if (start !== count) throw new Error('Overlapping or missing scalar-index interval');
                count = row.end;
            }
            expect(count).toBe(domain.count);
        }
    });

    it('partitions every scalar frame by both primitive widths and the roles of each division', () => {
        const supported = new Set<string>();
        for (const formula of letterEquationFormulas) for (const {range} of profiles) {
            const original = letterEquationDomain(formula.operations, range);
            const parts = [1, 2].map(digits => letterEquationDomain(formula.operations, range, digits as 1 | 2));
            expect(parts.reduce((sum, domain) => sum + domain.count, 0)).toBe(original.count);
            for (const [offset, part] of parts.entries()) {
                const widths = letterEquationWidths(part, formula.operations);
                expect([...widths.values()].reduce((sum, item) => sum + item.count, 0)).toBe(part.count);
                for (const [key, domain] of widths) {
                    if (letterEquationFormulas.indexOf(formula) < 10) supported.add(key);
                    for (const row of domain.rows) for (const index of [row.end - (row.last - row.first + 1), row.end - 1]) {
                        const data = letterEquationFrame(domain, formula.operations, index);
                        if (String(Math.min(...data.operands)).length !== offset + 1)
                            throw new Error('Smallest primitive width differs from selected profile');
                        checkStoryWidths(key, formula.operations, ...data.operands, data.intermediate);
                    }
                }
            }
        }
        expect([...supported].sort()).toEqual(widthProfiles);
        const operations = ['subtraction', 'subtraction'] as const;
        const domain = letterEquationDomain(operations, createCanonicalNumericRange(100), 2);
        const row = domain.rows.find(row => row.second === 10 && row.third === 10)!;
        const data = letterEquationFrame(domain, operations, row.end - (row.last - row.first + 1));
        expect(Math.min(...data.operands)).toBe(10);
        expect(data.answer).toBe(2);
        expect(() => letterEquationDomain(operations, createCanonicalNumericRange(100), 3 as never)).toThrow('digits');
    }, 60_000);

    it('retains all original native cell and frame totals independently of endpoint-case order', () => {
        let nativeCells = 0, nativeFrames = 0, allMatchingCells = 0;
        for (const formula of letterEquationFormulas.slice(0, 10)) for (const {range} of profiles) {
            const domain = letterEquationDomain(formula.operations, range);
            if (domain.count) {
                allMatchingCells++;
                const nativeRows = domain.rows.filter(row => row.second <= formula.secondLimit && row.third <= formula.thirdLimit);
                if (nativeRows.length) nativeCells++;
                nativeFrames += nativeRows.reduce((sum, row) => sum + row.last - row.first + 1, 0);
            }
        }
        expect(nativeCells).toBe(224);
        expect(nativeFrames).toBe(7772047013);
        expect(allMatchingCells).toBe(238);
    });

    it('retains the native ceiling and every reviewed operation upper slice, without forced balancing', () => {
        for (const formula of letterEquationFormulas.slice(0, 10)) {
            expect(letterEquationDomain(formula.operations, createCanonicalNumericRange(1000000)).count).toBeGreaterThan(0);
        }
        expect(letterEquationDomain(['addition', 'addition'], createCanonicalNumericRange(5)).count).toBe(0);
        expect(letterEquationDomain(['addition', 'subtraction'], createCanonicalNumericRange(5)).count).toBeGreaterThan(0);
        const domain = letterEquationDomain(['addition', 'addition'], createCanonicalNumericRange(1000));
        for (const index of [-1, domain.count, 0.5]) expect(() => letterEquationFrame(domain, ['addition', 'addition'], index)).toThrow();
        expect(() => letterEquationDomain(['addition', 'addition'], {...createCanonicalNumericRange(1000), maximumAbove: -1})).toThrow();
        expect(() => letterEquationDomain(['addition', 'addition'], createCanonicalNumericRange(1000, 100))).toThrow();
        expect(() => letterEquationDomain(['unsupported', 'addition'] as never, createCanonicalNumericRange(1000))).toThrow();
    });
});
