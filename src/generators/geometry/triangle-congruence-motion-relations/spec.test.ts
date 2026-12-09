import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-g-co.ts';
import {TriangleCongruenceMotionRelationsGenerator} from './generator.ts';
import {TriangleCongruenceMotionRelationsGeneratorSchema as schema} from './spec.ts';

it('resolves B.7 and the three B.8 congruence criteria', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => /^G-CO\.B\.[78]-/.test(t.id));
    expect(targets).toHaveLength(4);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) {
        const criterion = labels.includes(Area.ASATriangleCongruence) ? 'asa' : labels.includes(Area.SASTriangleCongruence) ? 'sas'
            : labels.includes(Area.SSSTriangleCongruence) ? 'sss' : 'correspondence';
        expect(generateWithLabels(new TriangleCongruenceMotionRelationsGenerator(), labels)?.data.criterion).toBe(criterion);
    }
});
