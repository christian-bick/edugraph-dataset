import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as activeTargets} from '../../../spec/kmk/upper-secondary.ts';
import {isBinomialCountProblem} from '../../../types/problem-guards/binomial-counts.ts';
import {BinomialCountsGenerator} from './generator.ts';
import {BinomialCountsGeneratorSchema as schema, spec} from './spec.ts';

it('selects each supported calculation from the active KMK binomial count variants', () => {
    const source = new BinomialCountsGenerator();
    const supportedLabels = new Set<string>(schema.relation[0]);
    const profiles = [
        ['KMK.AHR12.l1.f4f-binomial-model', 'model', []],
        ['KMK.AHR12.l1.f4f-binomial-probability', 'mass', [Area.ProbabilityMassFunction]],
        ['KMK.AHR12.l1.f4f-binomial-probability', 'cumulative', [Area.CumulativeDistributionFunction]],
        ['KMK.AHR12.l1.f4f-binomial-summaries', 'moments', [Area.ExpectedValue, Area.RandomVariableStandardDeviation]],
        ['KMK.AHR12.l1.t6v-normal-approximation', 'normal', [Area.NormalApproximation]]
    ] as const;
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([]);

    const targetIds = new Set<string>(profiles.map(([id]) => id));
    const targets = activeTargets.filter(target => targetIds.has(target.id.split('~')[0]!));
    expect(targets).toHaveLength(profiles.length);
    for (const [id, relation, focus] of profiles) {
        const areas = [Area.BinomialDistribution, ...focus];
        const matching = targets.filter(target => target.id.startsWith(id + '~') && areas.every(area => target.labels.includes(area)));
        expect(matching, relation).toHaveLength(1);
        const {labels} = matching[0]!;
        const mathematicalLabels = labels.filter(label => supportedLabels.has(label));
        expect(new Set(mathematicalLabels)).toEqual(new Set(areas));
        expect(schema.relation[1](mathematicalLabels)).toBe(relation);
        const sample = generateWithLabels(source, labels, spec);
        expect(isBinomialCountProblem(sample?.data)).toBe(true);
        expect(sample?.data.relation).toBe(relation);
    }
});
