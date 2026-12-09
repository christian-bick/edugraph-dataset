import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-g-c.ts';
import {CircleTheoremRelationsGenerator} from './generator.ts';
import {CircleTheoremRelationsGeneratorSchema} from './spec.ts';

it('resolves all five diagrams and the cyclic proof without substituting a stronger configuration', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.id.startsWith('G-C.A.2') || t.id.startsWith('G-C.A.3-prove-'));
    expect(targets).toHaveLength(6);
    expect(findSchemaFallbackContractIssues(CircleTheoremRelationsGeneratorSchema)).toEqual([]);
    const relations = targets.map(t => generateWithLabels(new CircleTheoremRelationsGenerator(), t.labels)?.data.relation);
    expect(new Set(relations)).toEqual(new Set(['chord-radius','central-inscribed','circumscribed','diameter-angle','radius-tangent','cyclic-quadrilateral']));
});
