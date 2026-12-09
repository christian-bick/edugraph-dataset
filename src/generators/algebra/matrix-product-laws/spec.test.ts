import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-n-vm.ts';
import {MatrixProductLawsGenerator} from './generator.ts';
import {MatrixProductLawsGeneratorSchema as schema} from './spec.ts';

it('resolves all three N-VM.C.9 requests to their specific mathematical law', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.id.startsWith('N-VM.C.9-'));
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) {
        const profile = schema.profile[1](labels.filter(l => schema.profile[0].includes(l)));
        expect(profile).toBe(labels.includes(Area.OperationAssociativity) ? 'associativity'
            : labels.includes(Area.OperationDistributivity) ? 'distributivity' : 'refutation');
        expect(generateWithLabels(new MatrixProductLawsGenerator(), labels)?.data.kind).toBe('matrix-product-laws');
    }
});
