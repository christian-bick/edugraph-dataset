import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-08.ts';
import {SlopeTriangleConfigurationsGenerator} from './generator.ts';
import {SlopeTriangleConfigurationsGeneratorSchema as schema} from './spec.ts';

it('draws the exact approved profile for every slope-derivation competency', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => target.id.startsWith('8.EE.B.6-'));
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(targets.map(({labels}) => generateWithLabels(new SlopeTriangleConfigurationsGenerator(), labels)?.data.profile))
        .toEqual(['similar-triangles', 'through-origin', 'with-intercept']);
});
