import {Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {countingArray, generatePositions} from './counting-helpers.ts';
import {fillsRectangle} from './number-array.ts';
import {spec as countOut} from '../views/counting/counting-objects-count-out/spec.ts';
import {spec as parity} from '../views/counting/counting-objects-parity/spec.ts';
import {spec as groups} from '../views/operations/operations-equal-groups/spec.ts';
import {spec as dots} from '../views/operations/operations-representation/spec.ts';
import {spec as direct} from '../views/operations/operations-word-problem/spec.ts';
import {spec as inverse} from '../views/operations/operations-word-problem-inversion/spec.ts';

describe('counted rectangles in pictorial views', () => {
    it('requires multiple complete rows and columns', () => {
        for (const [count, columns] of [[0, 3], [3, 1], [3, 3], [4, 3]]) {
            expect(fillsRectangle(count, columns)).toBe(false);
        }
        expect(fillsRectangle(6, 3)).toBe(true);
    });

    it('agrees with the actual line and box layouts, including wrapped lines', () => {
        for (const count of Array.from({length: 20}, (_, i) => i + 1)) {
            for (const [arrangement, layout] of [[Scope.LinearArrangement, 'line'], [Scope.BoxArrangement, 'array']] as const) {
                const positions = generatePositions(count, layout, 17);
                const columns = new Set(positions.map(p => p.x)).size;
                const rows = new Set(positions.map(p => p.y)).size;
                expect(countingArray(count, arrangement)).toBe(rows > 1 && columns > 1 && rows * columns === count);
            }
            expect(countingArray(count, Scope.ScatteredArrangement)).toBe(false);
            expect(countingArray(count, Scope.CircularArrangement)).toBe(false);
        }
    });

    it('counts the available objects, each parity group, or the groups themselves', () => {
        const supply = {availableCount: 12, numObjects: 4, simpleAnswer: 4};
        expect(countOut.formsNumberArray!(supply, {arrangement: Scope.LinearArrangement})).toBe(true);
        expect(countOut.formsNumberArray!(supply, {arrangement: Scope.CircularArrangement})).toBe(false);
        expect(parity.formsNumberArray!({kind: 'parity-grouping', groupSize: 8, numObjects: 17,
            remainder: 1, parity: 'odd'}, {})).toBe(true);
        for (const groupCount of [3, 5, 6]) {
            expect(groups.formsNumberArray!({operation: 'multiplication', groupSize: 3, groupCount,
                total: 3 * groupCount, answer: 3 * groupCount}, {})).toBe(groupCount === 6);
        }
    });

    it('distinguishes an array in the required story solution from a numeral-only answer', () => {
        const data = {operation: 'addition', num1: 3, num2: 5, answer: 8} as const;
        for (const story of [direct, inverse]) {
            expect(story.formsNumberArray!(data, {})).toBe(true);
            expect(story.formsNumberArray!({...data, num1: 2, answer: 7}, {})).toBe(false);
        }
        expect(dots.formsNumberArray!(data, {})).toBe(false);
        expect(dots.formsNumberArray!({...data, num2: 6, answer: 9}, {})).toBe(true);
        expect(dots.formsNumberArray!({operation: 'subtraction', num1: 8, num2: 2, answer: 6}, {})).toBe(false);
    });
});
