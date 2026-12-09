import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {FiniteRandomVariableGeneratorSchema} from './spec.ts';

it('distinguishes supplied, theoretical and empirical distributions', () => {
    const resolve = FiniteRandomVariableGeneratorSchema.evidence[1];
    expect(resolve([Area.RandomVariable, Area.SampleSpace])).toBe('given');
    expect(resolve([Area.ExpectedValue, Area.ProbabilityModel, Scope.ComputedEvidence])).toBe('theoretical');
    expect(resolve([Area.ProbabilityMassFunction, Area.RelativeFrequency, Scope.ObservedDataEvidence])).toBe('empirical');
});
