import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {DecisionPayoffModelGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('rejects a missing or unknown decision profile', () => {
    const generator = new DecisionPayoffModelGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'unknown' as never})).toThrow('goal of the decision');
});

it('matches only the requested kind of decision evidence', () => {
    const targetLabels = [Area.ProbabilisticDecisionAnalysis, Area.NumericOrder, Area.ConditionalProbability];
    const match = (generatorLabels: readonly string[]) => planCompatibility({
        identity: {targetId: 'conditional-decision', generatorId: spec.generatorId, viewId: 'decision-task'},
        targetLabels,
        generatorLabels,
        viewLabels: [],
        generatorRules: spec.compatibility,
        fields: []
    }).supported;
    expect(match(targetLabels)).toBe(true);
    expect(match([...targetLabels, Area.ExpectedValue])).toBe(false);
});

it('provides positive conditional denominators, overlap, and a net loss for nonwinning sectors', () => {
    const generator = new DecisionPayoffModelGenerator();
    for (let seed = 1; seed <= 30; seed++) {
        setSeed(3823 * seed);
        for (const profile of ['game', 'compare', 'event', 'conditional', 'union', 'expected'] as const) {
            const {data} = generator.generate({profile});
            expect(data.profile).toBe(profile);
            for (const item of data.alternatives) {
                expect(item.both + item.onlyA + item.onlyB + item.neither).toBe(data.total);
                expect(item.both + item.onlyB).toBeGreaterThan(0);
                expect(item.neither).toBeGreaterThan(0);
                expect(item.success - item.entry).toBeGreaterThan(0);
                expect(item.failure - item.entry).toBeLessThan(0);
            }
        }
    }
});
