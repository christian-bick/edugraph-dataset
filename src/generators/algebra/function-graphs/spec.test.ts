import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-08.ts';
import {isFunctionGraphsProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {FunctionGraphsGenerator} from './generator.ts';
import {FunctionGraphsGeneratorSchema as schema} from './spec.ts';

it('supports every approved Grade 8 variant with its required generator labels', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => /^8\.F\.(?:A\.3|B\.5)-/.test(target.id));
    expect(targets).toHaveLength(4);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    const generator = new FunctionGraphsGenerator();
    for (const {labels} of targets) {
        const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(domain?.alternatives.length).toBeGreaterThan(0);
        const sample = generateWithLabels(generator, labels);
        expect(isFunctionGraphsProblem(sample?.data)).toBe(true);
        const chosen = new Set(sample?.labels);
        const requested = schema.relation[0].filter(label => labels.includes(label));
        expect(requested.every(label => chosen.has(label))).toBe(true);
    }
});
