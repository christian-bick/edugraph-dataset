import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-08.ts';
import {isBivariateCategoricalDataProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {BivariateCategoricalDataGenerator} from './generator.ts';
import {BivariateCategoricalDataGeneratorSchema as schema} from './spec.ts';

it('supports every approved Grade 8 variant with its required generator labels', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => /^8\.SP\.A\.4-/.test(target.id));
    expect(targets).toHaveLength(5);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    const generator = new BivariateCategoricalDataGenerator();
    for (const {labels} of targets) {
        const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(domain?.alternatives).toHaveLength(1);
        const {config, resolvedLabels} = resolveSchemaChoices(schema, labels, {measure: domain!.alternatives[0]!.labels});
        expect(isBivariateCategoricalDataProblem(generator.generate(config).data)).toBe(true);
        expect(schema.measure[0].filter(label => labels.includes(label)).every(label => resolvedLabels.includes(label))).toBe(true);
    }
});
