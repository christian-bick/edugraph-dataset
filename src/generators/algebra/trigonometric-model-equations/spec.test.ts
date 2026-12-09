import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-f-tf.ts';
import {TrigonometricModelEquationsGenerator} from './generator.ts';
import {TrigonometricModelEquationsGeneratorSchema as schema} from './spec.ts';

it('resolves all nine contextual model permutations to the requested family and relation', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.id.startsWith('F-TF.B.7-'));
    expect(targets).toHaveLength(9);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) {
        const family = labels.includes(Area.Sine) ? 'sine' : labels.includes(Area.Cosine) ? 'cosine' : 'tangent';
        const relation = labels.includes(Area.NumericApproximation) ? 'numerical-value' : labels.includes(Area.SolutionSet) ? 'solution-set' : 'inverse-equation';
        expect(schema.relation[1](labels.filter(l => schema.relation[0].includes(l)))).toBe(relation);
        expect(generateWithLabels(new TrigonometricModelEquationsGenerator(), labels)?.data.family).toBe(family);
    }
});
