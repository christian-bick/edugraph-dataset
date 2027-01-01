import {expect, it} from 'vitest';
import {random, setSeed} from '../../../lib/random.ts';
import {multiplicationMethodComparison} from '../decimal-method-work.ts';
import {DecimalAlgorithmTracesGenerator} from './generator.ts';

const generator = new DecimalAlgorithmTracesGenerator();

it.each(['addition', 'subtraction', 'multiplication', 'division'] as const)('generates exact valid and repairable %s traces', operation => {
    const observed = new Set<boolean>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation});
        expect(data.operation).toBe(operation);
        if (data.operation === 'multiplication') {
            const valid = data.proposedProduct.scale === data.work.product.scale;
            observed.add(valid);
            expect(data.work.multiplicand.coefficient).toBeGreaterThan(0);
            expect(data.work.multiplier.coefficient).toBeGreaterThan(0);
            expect(data.work.product.coefficient).toBeGreaterThan(0);
            expect(data.proposedProduct.coefficient).toBeGreaterThan(0);
            expect(data.work.partialRows.every(row => row.alignedProduct > 0)).toBe(true);
            expect(data.proposedProduct.coefficient).toBe(data.work.multiplicand.coefficient * data.work.multiplier.coefficient);
            expect(data.work.product.scale).toBe(data.work.multiplicand.scale + data.work.multiplier.scale);
            expect(data.proposedProduct.numeral === data.work.product.numeral).toBe(valid);
        } else if (data.operation === 'division') {
            const valid = data.proposed.divisor.numeral === data.work.divisor.numeral;
            observed.add(valid);
            expect(data.work.steps.at(-1)?.remainder).toBe(0);
            expect(data.proposed.steps.at(-1)?.remainder).toBe(0);
            expect(data.proposed.quotient.numeral === data.work.quotient.numeral).toBe(valid);
            expect(data.proposed.normalization.divisor).toBe(data.work.normalization.divisor);
        } else {
            const valid = data.droppedRegroupAt === null;
            const firstDifference = data.proposedColumns.find((column, index) => column.regroupOut !== data.work.columns[index]!.regroupOut);
            observed.add(valid);
            expect(firstDifference?.placeExponent ?? null).toBe(data.droppedRegroupAt);
            expect(data.proposedNumeral === data.work.result.numeral).toBe(valid);
            if (firstDifference) {
                expect(firstDifference.regroupOut).toBe(0);
                expect(data.work.columns.find(column => column.placeExponent === firstDifference.placeExponent)?.regroupOut).toBe(1);
            }
        }
        setSeed(seed);
        expect(generator.generate({operation})).toEqual({data});
    }
    expect(observed).toEqual(new Set([true, false]));
});

it('rejects missing and unsupported operation selectors', () => {
    expect(() => generator.generate({})).toThrow('operation');
    expect(() => generator.generate({operation: 'power' as never})).toThrow('Expected addition');
});

it('keeps prior multiplication draws and random consumption whenever all partial rows are positive', () => {
    const repaired = new Set<number>();
    for (let seed = 0; seed < 180; seed++) {
        setSeed(seed);
        random(); // The review draws its valid-or-repair decision before constructing the work.
        const previous = multiplicationMethodComparison();
        if (previous.operation !== 'multiplication') throw new Error('Expected multiplication work.');
        const next = random();

        setSeed(seed);
        const {data} = generator.generate({operation: 'multiplication'});
        if (data.operation !== 'multiplication') throw new Error('Expected a multiplication trace.');
        expect(random()).toBe(next);
        if (previous.work.partialRows.every(row => row.alignedProduct > 0)) {
            expect(data.work).toEqual(previous.work);
        } else {
            expect(data.work.multiplicand).toEqual(previous.work.multiplicand);
            expect(data.work.multiplier.coefficient).toBe(previous.work.multiplier.coefficient + 1);
            expect(data.work.partialRows.every(row => row.alignedProduct > 0)).toBe(true);
            repaired.add(previous.work.multiplier.coefficient);
        }
    }
    expect(repaired).toEqual(new Set([50, 60, 70, 80]));
});
