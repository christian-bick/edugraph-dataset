import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-n-vm.ts';
import {MatrixEntrywisePairGenerator} from './generator.ts';
import {MatrixEntrywisePairGeneratorSchema as schema} from './spec.ts';

it('keeps vector components and matrix conformability on separate entrywise profiles', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.labels.includes(Area.EntrywiseCombination));
    expect(targets).toHaveLength(4);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) {
        const {data} = generateWithLabels(new MatrixEntrywisePairGenerator(), labels)!;
        expect(data.profile).toBe(labels.includes(Area.VectorComponents) ? 'column-vector' : 'matrix');
        expect(data.operation).toBe(labels.includes(Area.Addition) ? 'add' : 'subtract');
    }
});
