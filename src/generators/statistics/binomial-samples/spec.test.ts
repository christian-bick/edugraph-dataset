import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as activeTargets} from '../../../spec/kmk/upper-secondary.ts';
import {isBinomialSampleProblem} from '../../../types/problem-guards/binomial-samples.ts';
import {BinomialSamplesGenerator} from './generator.ts';
import {BinomialSamplesGeneratorSchema as schema, spec} from './spec.ts';

it('selects the estimation and precision contracts from their active KMK targets', () => {
    const source = new BinomialSamplesGenerator();
    const supportedLabels = new Set<string>(schema.relation[0]);
    const profiles = [
        ['KMK.AHR12.l1.f9p-estimate-success-probability', 'estimate', [Area.RelativeFrequency, Area.ParameterEstimation]],
        ['KMK.AHR12.l1.f9p-estimate-precision', 'precision', [Area.ConfidenceInterval, Area.MarginOfError]]
    ] as const;
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([Area.BinomialDistribution]);

    for (const [id, relation, areas] of profiles) {
        const matching = activeTargets.filter(target => target.id.startsWith(id + '~'));
        expect(matching, id).toHaveLength(1);
        const {labels} = matching[0]!;
        expect(labels).toContain(Area.BinomialDistribution);
        const mathematicalLabels = labels.filter(label => supportedLabels.has(label));
        expect(new Set(mathematicalLabels)).toEqual(new Set(areas));
        expect(schema.relation[1](mathematicalLabels)).toBe(relation);
        const sample = generateWithLabels(source, labels, spec);
        expect(isBinomialSampleProblem(sample?.data)).toBe(true);
        expect(sample?.data.relation).toBe(relation);
    }
});
