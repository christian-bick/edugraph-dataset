import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {scaledFactDomains} from './domain.ts';
import {ArithmeticKnownFactTransferGenerator} from './generator.ts';
import {spec} from './spec.ts';

const generator = new ArithmeticKnownFactTransferGenerator();
const million = createCanonicalNumericRange(1_000_000);

describe('same-operation decimal place-value transfer', () => {
    it.each([
        [Area.Addition, 'addition', (a: number, b: number) => a + b],
        [Area.Subtraction, 'subtraction', (a: number, b: number) => a - b],
        [Area.Multiplication, 'multiplication', (a: number, b: number) => a * b],
        [Area.Division, 'division', (a: number, b: number) => a / b]
    ] as const)('uses an exact %s fact and scales only the relevant terms', (area, operation, calculate) => {
        const frames = scaledFactDomains[operation];
        expect(frames.length).toBeGreaterThan(4);
        expect(new Set(frames.map(data => JSON.stringify(data))).size).toBe(frames.length);
        for (const data of frames) {
            expect(data.operation).toBe(operation);
            const {knownFact, derivedOperands, answer, placeShifts: [leftShift, rightShift, resultShift]} = data;
            const values = [...knownFact.operands, knownFact.result, ...derivedOperands, answer];
            expect(values.every(value => Number.isSafeInteger(value) && value > 0)).toBe(true);
            expect(Math.max(...derivedOperands)).toBeGreaterThanOrEqual(10);
            expect(Math.min(...derivedOperands) < 10).toBe(operation === 'multiplication' || operation === 'division');
            expect(hasCanonicalRangeWitness(values, million)).toBe(true);
            expect(calculate(...knownFact.operands)).toBe(knownFact.result);
            expect(calculate(...derivedOperands)).toBe(answer);
            expect(derivedOperands).toEqual([knownFact.operands[0] * 10 ** leftShift, knownFact.operands[1] * 10 ** rightShift]);
            expect(answer).toBe(knownFact.result * 10 ** resultShift);
            expect(leftShift).toBe(operation === 'multiplication' ? 0 : resultShift);
            expect(rightShift).toBe(operation === 'division' ? 0 : resultShift);
        }
        setSeed(`${area}:fact-transfer`);
        const draw = generateWithLabels(generator, [area])!;
        expect(frames).toContainEqual(draw.data);
        expect([...spec.generalLabels, ...draw.labels]).toEqual(expect.arrayContaining([
            area, Area.PlaceValue, Scope.TwoOperands, Scope.NumbersSmaller1000000
        ]));
        expect(draw.labels.includes(Scope.IntegerDividend)).toBe(operation === 'division');
        setSeed(`${area}:fact-transfer`);
        expect(generator.generate({operation}).data).toEqual(draw.data);
    });

    it('rejects unknown operations before drawing', () => {
        expect(() => generator.generate({operation: 'power'} as never)).toThrow('Expected one of the four');
        expect(() => generator.generate({})).toThrow();
    });
});
