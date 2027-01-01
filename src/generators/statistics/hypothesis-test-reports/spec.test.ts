import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as targets} from '../../../spec/kmk/upper-secondary.ts';
import {HypothesisTestReportsGenerator} from './generator.ts';
import {HypothesisTestReportsGeneratorSchema as schema, spec} from './spec.ts';

it('selects separate exact decision and error claim bundles from the authored targets', () => {
    const cases = targets.filter(({id}) => id.startsWith('KMK.AHR12.l1.s4c-'));
    expect(cases).toHaveLength(2);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([Area.HypothesisTest]);
    for (const {labels} of cases) {
        expect(schema.focus[1](labels)).toBe(labels.includes(Area.PValue) ? 'decision' : 'errors');
        expect(generateWithLabels(new HypothesisTestReportsGenerator(), labels)?.data.kind).toBe('binomial-hypothesis-test');
    }
    expect(() => schema.focus[1]([Area.StatisticalHypotheses, Area.SignificanceLevel, Area.PValue, Area.TestPower]))
        .toThrow(/Unsupported exact label combination/);
});
