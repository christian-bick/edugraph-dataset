import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as proportionalitySource} from '../../../spec/ccss/grade-07.ts';
import {isDirectProportionCovariationProblem} from '../../../types/problem-guards/direct-proportion.ts';
import {DirectProportionRelationsGenerator} from './generator.ts';
import {DirectProportionRelationsGeneratorSchema as schema} from './spec.ts';

it('resolves precisely the direct law for every Grade 7 unit-rate, equation and graph interpretation target', () => {
    const targets = proportionalitySource.filter(target => /^7\.RP\.A\.2[bcd]-/.test(target.id));
    expect(targets).toHaveLength(7);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) {
        const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(domain?.alternatives.map(alternative => alternative.labels)).toEqual([[Area.DirectProportionalDependence]]);
        setSeed(12);
        const sample = generateWithLabels(new DirectProportionRelationsGenerator(), labels);
        expect(isDirectProportionCovariationProblem(sample?.data)).toBe(true);
        expect(sample?.labels).toEqual([Area.DirectProportionalDependence]);
    }
});
