import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig,findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {CountingBasedEventProbabilityViewSchema as probabilitySchema,spec as probability} from '../../../visuals/views/statistics/counting-based-event-probability/spec.ts';
import {SelectionCountProblemViewSchema as countSchema,spec as count} from '../../../visuals/views/statistics/selection-count-problem/spec.ts';
import {CombinatorialEventSelectionsGeneratorSchema as schema,spec} from './spec.ts';
const g = {generatorId:spec.generatorId,generalLabels:spec.generalLabels,schema,spec};
const views = [{viewId:count.viewId,generalLabels:count.generalLabels,schema:countSchema,spec:count},
    {viewId:probability.viewId,generalLabels:probability.generalLabels,schema:probabilitySchema,spec:probability}];
it.each([[Area.OrderedSelectionWithoutRepetition,'podium'],[Area.PermutationCounting,'lineup'],[Area.BinomialCoefficient,'committee']] as const)(
    'routes the count and event probability for %s separately', (label,method) => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        for (const chance of [true,false]) {
            const labels = [Ability.ProcedureExecution,Ability.ProcedureIdentification,label,...(chance ? [Area.ClassicalProbability] : [])];
            expect(extractConfig(schema,labels).config.method).toBe(method);
            expect(views.filter(v => planModelCompatibility({id:method,labels},g,v).supported).map(v => v.viewId))
                .toEqual([chance ? probability.viewId : count.viewId]);
        }
    });
