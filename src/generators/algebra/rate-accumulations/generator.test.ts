import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {calculusFraction} from '../../../types/calculus-affine.ts';
import {addAffineScalars, multiplyAffineScalars} from '../../../types/problem-guards/algebra-affine.ts';
import {isRateAccumulationProblem} from '../../../types/rate-accumulation-problems.ts';
import {RateAccumulationsGenerator} from './generator.ts';

const generator = new RateAccumulationsGenerator();

it.each(['stock', 'meaning', 'theorem'] as const)('certifies signed changes and physical stock for %s', task => {
    const signs = new Set<number>(), zeroInitial = new Set<boolean>();
    for (let seed = 0; seed < 110; seed++) {
        setSeed(seed);
        const {data} = generator.generate({task});
        expect(isRateAccumulationProblem(data)).toBe(true);
        const [first, second] = data.changes;
        expect(Math.sign(first.numerator)).toBe(-Math.sign(second.numerator));
        expect(data.netChange).toEqual(addAffineScalars(first, second));
        expect(data.finalStock).toEqual(addAffineScalars(calculusFraction(data.initialStock), data.netChange));
        expect(data.finalStock.numerator).toBeGreaterThanOrEqual(0);
        signs.add(Math.sign(data.netChange.numerator));
        zeroInitial.add(data.initialStock === 0);
        if (task === 'theorem') {
            const {height, refinements} = data.strip!;
            expect(refinements).toHaveLength(4);
            for (const {width, average, change} of refinements) {
                expect(average).toEqual(addAffineScalars(height, multiplyAffineScalars(calculusFraction(data.rule.slope, 2), width)));
                expect(change).toEqual(multiplyAffineScalars(width, average));
            }
        } else expect(data.strip).toBeNull();
        expect(isRateAccumulationProblem({...data, finalStock: calculusFraction(-1)})).toBe(false);
    }
    expect(signs).toEqual(new Set([-1, 0, 1]));
    expect(zeroInitial).toEqual(task === 'meaning' ? new Set([true, false]) : new Set([false]));
});

it('rejects a missing or unknown accumulation profile', () => {
    expect(() => generator.generate({})).toThrow('task');
    expect(() => generator.generate({task: 'difference' as never})).toThrow('accumulation');
});
