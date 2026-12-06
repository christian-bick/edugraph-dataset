import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as grade7} from '../../../spec/ccss/grade-07.ts';
import {implementationTodos as grade8Todos, spec as grade8} from '../../../spec/ccss/grade-08.ts';
import {isDirectProportionCovariationProblem} from '../../../types/problem-guards/direct-proportion.ts';
import {isSignedProportionalLineProblem} from '../../../types/problem-guards/grade-08-proportional-line.ts';
import {DirectProportionRelationsGenerator} from './generator.ts';
import {DirectProportionRelationsGeneratorSchema as schema} from './spec.ts';

it('resolves precisely the direct law for every Grade 7 unit-rate, equation and graph interpretation target', () => {
    const targets = grade7.filter(target => /^7\.RP\.A\.2[bcd]-/.test(target.id));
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

it('selects the signed witness for both Grade 8 line tasks', () => {
    const targets = [...grade8, ...grade8Todos].filter(({id}) => /^8\.EE\.B\.5-(graph-proportions|interpret-unit-rate-as-slope)~/.test(id));
    expect(targets).toHaveLength(2);
    for (const {labels} of targets) {
        const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(domain?.alternatives.map(alternative => alternative.labels)).toEqual([[Area.DirectProportionalDependence, Area.Slope]]);
        setSeed(12);
        const {config} = resolveSchemaChoices(schema, labels, {relations: domain!.alternatives[0]!.labels});
        expect(isSignedProportionalLineProblem(new DirectProportionRelationsGenerator().generate(config).data)).toBe(true);
    }
});
