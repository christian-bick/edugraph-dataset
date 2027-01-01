import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as active} from '../../../spec/kmk/upper-secondary.ts';
import {ContrastingRandomVariablesGenerator} from './generator.ts';
import {ContrastingRandomVariablesGeneratorSchema as schema, spec} from './spec.ts';

it('requires a target that explicitly requests both underlying distribution types', () => {
    const targets = active.filter(({id}) => id.startsWith('KMK.AHR12.l1.r5q-variable-types~'));
    expect(targets).toHaveLength(1);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([Area.RandomVariable, Area.DiscreteProbabilityDistribution, Area.ContinuousProbabilityDistribution]);
    const labels = targets[0]!.labels;
    const accepts = (requested: readonly string[]) => spec.compatibility![0]!.predicate({
        exact: (scope, label) => scope === 'target' && requested.includes(label),
        has: (scope, label) => scope === 'target' && requested.includes(label)
    });
    expect(accepts(labels)).toBe(true);
    expect(accepts(labels.filter(label => label !== Area.ContinuousProbabilityDistribution))).toBe(false);
    expect(generateWithLabels(new ContrastingRandomVariablesGenerator(), labels)?.data.kind).toBe('contrasting-random-variables');
});
