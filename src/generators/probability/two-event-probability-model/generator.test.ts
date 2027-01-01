import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {orderedDrawCounts} from '../../../types/two-event-probability-problems.ts';
import generator from './generator.ts';

it('generates exact joint partitions with positive denominators and both independence decisions', () => {
    const independence = new Set<boolean>();
    const addition = new Set<boolean>();
    const direction = new Set<boolean>();
    for (let seed = 1; seed <= 80; seed++) {
        for (const profile of ['independence', 'conditional', 'combined', 'classical', 'addition', 'multiplication'] as const) {
            setSeed(seed * 7129);
            const {data} = generator.generate({profile});
            const {both, onlyA, onlyB, neither, reversed} = data;
            const a = both + onlyA;
            const b = both + onlyB;
            const total = a + onlyB + neither;
            expect([both, onlyA, onlyB, neither].every(count => Number.isInteger(count) && count >= 0)).toBe(true);
            expect(a).toBeGreaterThan(0);
            expect(b).toBeGreaterThan(0);
            expect(a + b - both).toBeLessThan(total);
            expect(data.profile).toBe(profile);
            expect(data).not.toHaveProperty('stageDesign');
            if (profile === 'independence') independence.add(total * both === a * b);
            if (profile === 'addition') addition.add(both > 0);
            if (profile === 'classical') direction.add(reversed);
        }
    }
    expect(independence).toEqual(new Set([true, false]));
    expect(addition).toEqual(new Set([true, false]));
    expect(direction).toEqual(new Set([true, false]));
});

it('draws the fixed-stage profile only for its exact mathematical request', () => {
    const labels = [Area.EventIndependence, Scope.FixedLengthJointTrial];
    expect(generateWithLabels(generator, labels)?.data.profile).toBe('stage-independence');
    expect(generateWithLabels(generator, [Area.EventIndependence])?.data.profile).toBe('independence');
});

it('preserves both Bernoulli-stage marginals while testing two different joint laws', () => {
    const orderings = new Set<boolean>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'stage-independence'});
        const design = data.stageDesign;
        expect(design).toBeDefined();
        if (!design) throw new Error('Missing binary-stage design');
        orderings.add(data.reversed);
        expect(data).toMatchObject(orderedDrawCounts(design, !data.reversed));
        for (const replacement of [true, false]) {
            const {both, onlyA, onlyB, neither} = orderedDrawCounts(design, replacement);
            const total = both + onlyA + onlyB + neither;
            const size = design.blue + design.orange;
            expect(total).toBe(size * (size - Number(!replacement)));
            expect((both + onlyA) * size).toBe(total * design.blue);
            expect((both + onlyB) * size).toBe(total * design.blue);
            expect(both * total === (both + onlyA) * (both + onlyB)).toBe(replacement);
        }
    }
    expect(orderings.size).toBe(2);
});

it('requires the selected profile', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
});
