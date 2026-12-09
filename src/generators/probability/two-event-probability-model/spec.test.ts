import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {TwoEventProbabilityModelGeneratorSchema} from './spec.ts';

it('routes exact learner relationships to their probability profiles', () => {
    const resolve = TwoEventProbabilityModelGeneratorSchema.profile[1];
    expect(resolve([Area.EventIndependence])).toBe('independence');
    expect(resolve([Area.ConditionalProbability])).toBe('conditional');
    expect(resolve([Area.EventIndependence, Area.ConditionalProbability])).toBe('combined');
    expect(resolve([Area.ClassicalProbability, Area.ConditionalProbability])).toBe('classical');
    expect(resolve([Area.AdditionProbabilityRule, Area.DiscreteUniformDistribution])).toBe('addition');
    expect(resolve([Area.MultiplicationProbabilityRule, Area.DiscreteUniformDistribution])).toBe('multiplication');
});
