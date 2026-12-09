import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-a-rei.ts';
import {PlanarLinearInequalitiesGenerator} from './generator.ts';
import {PlanarLinearInequalitiesGeneratorSchema} from './spec.ts';

it('resolves both A-REI.D.12 profiles with their approved generator and view ownership', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => target.id.startsWith('A-REI.D.12-'));
    expect(targets).toHaveLength(2);
    expect(findSchemaFallbackContractIssues(PlanarLinearInequalitiesGeneratorSchema)).toEqual([]);
    for (const target of targets) {
        const stub = generateWithLabels(new PlanarLinearInequalitiesGenerator(), target.labels);
        expect(stub).not.toBeNull();
        expect(stub!.data.constraints.length === 1).toBe(target.id.startsWith('A-REI.D.12-graph-linear-inequality~'));
    }
});
