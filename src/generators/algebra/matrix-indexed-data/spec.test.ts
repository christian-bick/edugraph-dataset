import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-n-vm.ts';
import {MatrixIndexedDataGenerator} from './generator.ts';
import {MatrixIndexedDataGeneratorSchema as schema} from './spec.ts';

it('selects the network only for the adjacency variant of the three indexed-data targets', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.id.startsWith('N-VM.C.6-'));
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) expect(generateWithLabels(new MatrixIndexedDataGenerator(), labels)?.data.context === 'network')
        .toBe(labels.includes(Area.AdjacencyMatrix));
});
