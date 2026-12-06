import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-08.ts';
import {isBivariateModelObservationProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {BivariateMeasurementsGenerator} from './generator.ts';
import {BivariateMeasurementsGeneratorSchema as schema} from './spec.ts';

it('supports every approved Grade 8 variant with its required generator labels', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target =>
        /^8\.SP\.(?:A\.1-construct-bivariate-scatter-plot|A\.2-(?!assess-informal-line-fit)|A\.3-)/.test(target.id));
    expect(targets).toHaveLength(5);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    const generator = new BivariateMeasurementsGenerator();
    for (const {labels} of targets) {
        const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(domain?.alternatives.length).toBeGreaterThan(0);
        const sample = generateWithLabels(generator, labels);
        expect(isBivariateModelObservationProblem(sample?.data)).toBe(true);
        const chosen = new Set(sample?.labels);
        const requested = schema.profile[0].filter(label => labels.includes(label));
        expect(requested.every(label => chosen.has(label))).toBe(true);
    }
});
