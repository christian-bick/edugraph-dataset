import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {DecisionPayoffModelGeneratorSchema} from './spec.ts';

it('distinguishes game, strategy and different probability calculations', () => {
    const resolve = DecisionPayoffModelGeneratorSchema.profile[1];
    const decision = [Area.ProbabilisticDecisionAnalysis, Area.NumericOrder];
    expect(resolve([Area.ExpectedValue, Scope.GameOfChancePayoff])).toBe('game');
    expect(resolve([Area.ExpectedValue, Area.NumericOrder])).toBe('compare');
    expect(resolve([...decision, Area.ProbabilityEvent])).toBe('event');
    expect(resolve([...decision, Area.ConditionalProbability])).toBe('conditional');
    expect(resolve([...decision, Area.AdditionProbabilityRule])).toBe('union');
    expect(resolve([...decision, Area.ExpectedValue])).toBe('expected');
});
