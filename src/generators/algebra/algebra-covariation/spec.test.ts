import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-06.ts';
import {implementationTodos as highSchoolTodos, spec as highSchoolTargets} from '../../../spec/ccss/highschool-a-ced.ts';
import type {ConfigSchema} from '../../../types/schema.ts';
import {AlgebraDependentEquationModelViewSchema, spec as model} from '../../../visuals/views/operations/algebra-dependent-equation-model/spec.ts';
import {AlgebraCovariationInterpretationViewSchema, spec as interpretation} from '../../../visuals/views/operations/algebra-covariation-interpretation/spec.ts';
import {AlgebraCovariationTableGraphViewSchema, spec as construction} from '../../../visuals/views/operations/algebra-covariation-table-graph/spec.ts';
import {AlgebraRelationScaledGraphViewSchema, spec as scaledGraph} from '../../../visuals/views/operations/algebra-relation-scaled-graph/spec.ts';
import {AlgebraCovariationGenerator} from './generator.ts';
import {AlgebraCovariationGeneratorSchema, spec} from './spec.ts';

const leaves=[
    ['6.EE.C.9-model-dependent-quantity~',model,AlgebraDependentEquationModelViewSchema,2,'quantitative-origin'],
    ['6.EE.C.9-relate-equation-table-graph~',interpretation,AlgebraCovariationInterpretationViewSchema,1,'designated-dependency'],
    ['6.EE.C.9-tabulate-and-graph-covariation~',construction,AlgebraCovariationTableGraphViewSchema,0,'numerical-correspondence']
] as const;
function plan(labels: readonly string[],view:typeof model,id='covariation',schema: ConfigSchema = {}) {
    return planCompatibility({identity:{targetId:id,generatorId:spec.generatorId,viewId:view.viewId},targetLabels:labels,
        generatorLabels:spec.generalLabels,viewLabels:view.generalLabels,generatorRules:spec.compatibility,viewRules:view.compatibility,
        fields:[...normalizeSchemaChoices(AlgebraCovariationGeneratorSchema,labels,'generator'),...normalizeSchemaChoices(schema,labels,'view')]});
}
describe('covariation claim ownership and actual target plans', () => {
    it('preserves the common function/equation and three legacy fallback relations', () => {
        expect(spec.generalLabels).toEqual([Area.NumericFunction,Area.Equation]);
        expect(findSchemaFallbackContractIssues(AlgebraCovariationGeneratorSchema)).toEqual([]);
        expect(AlgebraCovariationGeneratorSchema.relations[2]).toEqual([[Area.AlgebraicModeling,Area.IndependentVariable,Area.DependentVariable],[Area.IndependentVariable,Area.DependentVariable],[],[Area.AffineExpressionDependence, Scope.TwoVariables]]);
        expect(AlgebraCovariationGeneratorSchema.relations[2].map(labels=>AlgebraCovariationGeneratorSchema.relations[1]([...labels])))
            .toEqual(['quantitative-origin','designated-dependency','numerical-correspondence','full-domain-correspondence']);
    });

    it('matches only the affine A-CED.A.2 graph and supplies a bare relation over the whole quantity domain', () => {
        const targets = [...highSchoolTargets, ...highSchoolTodos]
            .filter(target => target.id.startsWith('A-CED.A.2-graph-quantity-relationship~'));
        expect(targets).toHaveLength(3);
        const generator = new AlgebraCovariationGenerator();
        for (const target of targets) {
            const result = plan(target.labels, scaledGraph, target.id, AlgebraRelationScaledGraphViewSchema);
            expect(result.supported).toBe(target.labels.includes(Area.AffineExpressionDependence));
            if (!result.supported) continue;
            const draw = generatePlannedDraw({generator, viewSchema: AlgebraRelationScaledGraphViewSchema, plan: result.plan,
                sampleKey: [target.id, spec.generatorId, scaledGraph.viewId, 'train', 'question', 'inst:0'].join('#'), seed: 31, attempt: 1});
            expect(draw.labels).toEqual(expect.arrayContaining([Area.AffineExpressionDependence, Scope.TwoVariables, Area.LineGraphing]));
            setSeed(31);
            const {data} = generator.generate({relations: 'full-domain-correspondence'});
            expect(draw.stub?.data).toEqual(data);
            expect(data.selectedRelations).toEqual([]);
            expect(data.table.at(-1)?.value.input).toEqual(data.input.domain.maximum);
            expect(draw.labels).not.toContain(Area.AlgebraicModeling);
            expect(draw.labels).not.toContain(Area.IndependentVariable);
            expect(draw.labels).not.toContain(Area.DependentVariable);
        }
    });

    it('executes all three actual reviewed target plans with precisely the authored emitted sets', () => {
        const targets=[...activeTargets,...implementationTodos];
        const generator = new AlgebraCovariationGenerator();
        for (const [prefix,view,schema,proofCount,relations] of leaves) {
            const selected=targets.filter(target=>target.id.startsWith(prefix));expect(selected).toHaveLength(1);
            for (const target of selected) {
                const result=plan(target.labels,view,target.id,schema);expect(result.supported).toBe(true);if(!result.supported)continue;
                for (let seed=0;seed<8;seed++) {
                    const draw=generatePlannedDraw({generator,viewSchema:schema,plan:result.plan,
                        sampleKey:`${target.id}#${spec.generatorId}#${view.viewId}#train#question#inst:0`,seed,attempt:1});
                    expect(new Set(draw.labels)).toEqual(new Set(target.labels));expect(draw.stub?.data.selectedRelations).toHaveLength(proofCount);
                    setSeed(seed);
                    expect(draw.stub?.data).toEqual(generator.generate({relations}).data);
                }
                for (const [,other] of leaves) if(other.viewId!==view.viewId) expect(plan(target.labels,other).supported).toBe(false);
            }
        }
    });

    it('uses relation labels for mathematics independently of Ability', () => {
        for (const labels of AlgebraCovariationGeneratorSchema.relations[2]) {
            setSeed(31);const first=generateWithLabels(new AlgebraCovariationGenerator(),[...labels,Ability.Formalization]);
            setSeed(31);expect(generateWithLabels(new AlgebraCovariationGenerator(),[...labels,Ability.Interpretation])).toEqual(first);
        }
    });

});
