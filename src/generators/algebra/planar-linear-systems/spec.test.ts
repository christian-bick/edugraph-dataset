import {expect, it} from 'vitest';
import {Area} from 'edugraph-ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-08.ts';
import {PlanarLinearSystemsGenerator} from './generator.ts';
import {PlanarLinearSystemsGeneratorSchema as schema} from './spec.ts';

it('draws the complete requested profile of each simultaneous-equation target', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => target.id.startsWith('8.EE.C.8'));
    expect(targets).toHaveLength(7);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {id, labels} of targets) {
        const p = id.includes('intersection') ? 'correspondence' : id.includes('graphically') ? 'estimate'
            : id.includes('algebraically') ? labels.includes(Area.SystemSubstitution) ? 'substitution' : 'elimination'
            : id.includes('inspect') ? 'inspection' : 'model';
        expect(generateWithLabels(new PlanarLinearSystemsGenerator(), labels)?.data.profile).toBe(p);
    }
});
