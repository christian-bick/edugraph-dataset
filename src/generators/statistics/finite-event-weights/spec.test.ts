import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as esa} from '../../../spec/kmk/secondary-esa.ts';
import {spec as msa} from '../../../spec/kmk/secondary-msa.ts';
import {isFiniteEventWeightsProblem} from '../../../types/problem-guards/finite-event-weights.ts';
import {FiniteEventWeightsGenerator} from './generator.ts';
import {FiniteEventWeightsGeneratorSchema as schema} from './spec.ts';

it('selects uniform or nonuniform weights from exact authored distribution labels', () => {
    const targets = [...esa, ...msa].filter(({id}) => id.includes('-digital-probability~') || id.includes('-weighted-event~'));
    expect(targets).toHaveLength(6);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) {
        const profile = labels.includes(Area.DiscreteUniformDistribution) ? 'uniform' : 'weighted';
        expect(schema.profile[1](labels)).toBe(profile);
        const draw = generateWithLabels(new FiniteEventWeightsGenerator(), labels);
        expect(isFiniteEventWeightsProblem(draw?.data)).toBe(true);
        expect(draw?.data.distribution).toBe(profile);
    }
});
