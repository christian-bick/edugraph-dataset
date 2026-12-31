import {describe, expect, it} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isWholeNumberIntervalProblem} from '../../../types/problem-guards/whole-number-interval.ts';
import {WholeNumberIntervalGenerator} from './generator.ts';
import {wholeNumberIntervalRange} from './spec.ts';

const generator = new WholeNumberIntervalGenerator();
const config = {range: wholeNumberIntervalRange};

describe('WholeNumberIntervalGenerator', () => {
    it('draws exact positive ticks, distinct interior locations and the one-million endpoint', () => {
        const interiorPoints = new Set<number>();
        const interiorSteps = new Set<number>();
        const endpointSteps = new Set<number>();
        for (let seed = 0; seed < 24; seed++) {
            setSeed(seed);
            const {data} = generator.generate(config);
            const [interior, endpoint] = data.intervals;
            expect(isWholeNumberIntervalProblem(data)).toBe(true);
            expect(hasCanonicalRangeWitness(data.intervals.flatMap(({ticks}) => ticks), config.range)).toBe(true);
            expect(interior.pointIndex).toBeGreaterThanOrEqual(2);
            expect(interior.pointIndex).toBeLessThan(interior.ticks.length - 1);
            expect(endpoint.pointIndex).toBe(endpoint.ticks.length - 1);
            expect(endpoint.ticks[endpoint.pointIndex]).toBe(1_000_000);

            interiorPoints.add(interior.ticks[interior.pointIndex]!);
            interiorSteps.add(interior.ticks[1] - interior.ticks[0]);
            endpointSteps.add(endpoint.ticks[1] - endpoint.ticks[0]);
        }
        expect(interiorPoints.size).toBeGreaterThan(4);
        expect(interiorSteps.size).toBeGreaterThan(1);
        expect(endpointSteps.size).toBeGreaterThan(1);
    });

    it('replays the same ticks and locations for the same seed', () => {
        setSeed(813);
        const first = generator.generate(config);
        setSeed(813);
        expect(generator.generate(config)).toEqual(first);
    });

    it('rejects a missing range and invalid canonical range fields', () => {
        expect(() => generator.generate({})).toThrow(GeneratorValidationError);
        for (const patch of [{min: 5}, {max: 100_000}, {maximumAbove: 10_000}, {minimumBelow: 10}]) {
            expect(() => generator.generate({range: {...config.range, ...patch}})).toThrow('Expected the canonical range');
        }
    });
});
