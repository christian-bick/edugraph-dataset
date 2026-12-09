import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isSignedAffineQuantityProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {SignedAffineQuantityGenerator} from './generator.ts';

describe('signed affine quantity evidence', () => {
    it.each(['signed-model', 'signed-parameters'] as const)('builds exact, varied %s witnesses', relations => {
        const producer = new SignedAffineQuantityGenerator();
        const directions = new Set<string>();
        const interceptSigns = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = producer.generate({relations});
            expect(isSignedAffineQuantityProblem(data)).toBe(true);
            expect(data.source).toBe(relations);
            directions.add(data.relation.direction);
            interceptSigns.add(Math.sign(data.parameterWitness.initial.y));
            const {first, second, inputDifference, outputDifference, initial} = data.parameterWitness;
            expect(first.x).toBeGreaterThan(0);
            expect(second.x).toBeGreaterThan(first.x);
            expect((second.y - first.y) / (second.x - first.x)).toBe(data.relation.slope);
            expect(initial.y).toBe(first.y - data.relation.slope * first.x);
            expect(outputDifference / inputDifference).toBe(data.relation.slope);
            expect(isSignedAffineQuantityProblem({...data, parameterWitness: {...data.parameterWitness, inputDifference: 0}}))
                .toBe(false);
        }
        expect(directions).toEqual(new Set(['increasing', 'decreasing', 'constant']));
        expect(interceptSigns).toEqual(new Set([-1, 1]));
    });

    it('validates the supported mathematical profiles', () => {
        const producer = new SignedAffineQuantityGenerator();
        expect(() => producer.generate({})).toThrow('relations');
        expect(() => producer.generate({relations: 'quantitative-origin' as never})).toThrow('signed affine relationship');
    });

    it('uses a nonhorizontal equation when both coordinates vary and keeps the initial-value unit witness', () => {
        const producer = new SignedAffineQuantityGenerator();
        const observed = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = producer.generate({relations: 'signed-equation', varyingCoordinates: true});
            expect(isSignedAffineQuantityProblem(data)).toBe(true);
            expect(data.parameterWitness.outputDifference).not.toBe(0);
            setSeed(seed);
            const {data: parameters} = producer.generate({relations: 'signed-parameters', valueAtZero: true});
            expect(parameters.parameterWitness.first.x).toBe(1);
            expect(parameters.parameterWitness.first.y - parameters.parameterWitness.initial.y).toBe(parameters.relation.slope);
            observed.add(parameters.relation.slope);
        }
        expect(observed.has(0)).toBe(true);
    });
});
