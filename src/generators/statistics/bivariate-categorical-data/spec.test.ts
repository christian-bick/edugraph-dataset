import {expect, it} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-08.ts';
import {isBivariateCategoricalDataProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {BivariateCategoricalDataGenerator} from './generator.ts';
import {TwoWayTableConditionalEstimateViewSchema as estimateSchema,spec as estimate} from '../../../visuals/views/statistics/two-way-table-conditional-estimate/spec.ts';
import {TwoWayTableIndependenceTestViewSchema as testSchema,spec as test} from '../../../visuals/views/statistics/two-way-table-independence-test/spec.ts';
import {BivariateCategoricalDataGeneratorSchema as schema, spec} from './spec.ts';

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

it.each([
    {id:test.viewId,measure:'independence',labels:[Area.FrequencyDistribution,Area.EventIndependence,Scope.TwoWayTable,Ability.ProcedureExecution,Ability.ConceptClassification]},
    {id:estimate.viewId,measure:'conditional-estimate',labels:[Area.ConditionalRelativeFrequency,Area.ConditionalProbability,Scope.TwoWayTable,Ability.ProcedureExecution,Ability.ResultInterpretation]}
])('routes the requested $measure event task to a single leaf', ({id,measure,labels}) => {
    const g = {generatorId:spec.generatorId,generalLabels:spec.generalLabels,schema,spec};
    const views = [{viewId:test.viewId,generalLabels:test.generalLabels,schema:testSchema,spec:test},
        {viewId:estimate.viewId,generalLabels:estimate.generalLabels,schema:estimateSchema,spec:estimate}];
    expect(views.filter(v => planModelCompatibility({id,labels},g,v).supported).map(v => v.viewId)).toEqual([id]);
    const [domain] = normalizeSchemaChoices(schema,labels,'generator');
    const chosen = domain!.alternatives.find(a => a.labels.includes(measure === 'independence' ? Area.EventIndependence : Area.ConditionalProbability))!;
    expect(resolveSchemaChoices(schema,labels,{measure:chosen.labels}).config.measure).toBe(measure);
});
