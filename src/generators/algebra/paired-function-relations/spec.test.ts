import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-08.ts';
import {isPairedFunctionRelationsProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {PairedFunctionRelationsGenerator} from './generator.ts';
import {PairedFunctionRelationsGeneratorSchema as schema} from './spec.ts';

it('supports every approved Grade 8 variant with its required generator labels', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => /^8\.(?:F\.A\.2-compare-function-properties|EE\.B\.5-compare-proportional-representations)~/.test(target.id));
    expect(targets).toHaveLength(18);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    const generator = new PairedFunctionRelationsGenerator();
    for (const {labels} of targets) {
        const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(domain?.alternatives.length).toBeGreaterThan(0);
        const sample = generateWithLabels(generator, labels);
        expect(isPairedFunctionRelationsProblem(sample?.data)).toBe(true);
        const chosen = new Set(sample?.labels);
        const requested = schema.property[0].filter(label => labels.includes(label));
        expect(requested.every(label => chosen.has(label))).toBe(true);
    }
});
