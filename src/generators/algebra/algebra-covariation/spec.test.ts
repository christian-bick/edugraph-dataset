import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-06.ts';
import {spec as grade8Targets} from '../../../spec/ccss/grade-08.ts';
import {isSignedAffineQuantityProblem} from '../../../types/problem-guards/grade-08-functions-statistics.ts';
import type {ConfigSchema} from '../../../types/schema.ts';
import {AffineParameterDeterminationViewSchema, spec as determination} from '../../../visuals/views/operations/affine-parameter-determination/spec.ts';
import {AffineParameterDeterminationFromPairsViewSchema, spec as fromPairs} from '../../../visuals/views/operations/affine-parameter-determination-from-pairs/spec.ts';
import {AffineParameterInterpretationViewSchema, spec as parameters} from '../../../visuals/views/operations/affine-parameter-interpretation/spec.ts';
import {AlgebraDependentEquationModelViewSchema, spec as model} from '../../../visuals/views/operations/algebra-dependent-equation-model/spec.ts';
import {AlgebraCovariationInterpretationViewSchema, spec as interpretation} from '../../../visuals/views/operations/algebra-covariation-interpretation/spec.ts';
import {AlgebraCovariationTableGraphViewSchema, spec as construction} from '../../../visuals/views/operations/algebra-covariation-table-graph/spec.ts';
import {AlgebraCovariationGenerator} from './generator.ts';
import {AlgebraCovariationGeneratorSchema, spec} from './spec.ts';

const leaves=[
    ['6.EE.C.9-model-dependent-quantity~',model,AlgebraDependentEquationModelViewSchema,2],
    ['6.EE.C.9-relate-equation-table-graph~',interpretation,AlgebraCovariationInterpretationViewSchema,1],
    ['6.EE.C.9-tabulate-and-graph-covariation~',construction,AlgebraCovariationTableGraphViewSchema,0]
] as const;
function plan(labels: readonly string[],view:typeof model,id='covariation',schema: ConfigSchema = {}) {
    return planCompatibility({identity:{targetId:id,generatorId:spec.generatorId,viewId:view.viewId},targetLabels:labels,
        generatorLabels:spec.generalLabels,viewLabels:view.generalLabels,generatorRules:spec.compatibility,viewRules:view.compatibility,
        fields:[...normalizeSchemaChoices(AlgebraCovariationGeneratorSchema,labels,'generator'),...normalizeSchemaChoices(schema,labels,'view')]});
}
describe('covariation claim ownership and actual target plans', () => {
    it('preserves the common function/equation and three legacy fallback relations', () => {
        expect(spec.generalLabels).toEqual([Area.NumericFunction,Area.Equation]);expect(Object.keys(AlgebraCovariationGeneratorSchema)).toEqual(['relations']);
        expect(findSchemaFallbackContractIssues(AlgebraCovariationGeneratorSchema)).toEqual([]);
        const alternatives = AlgebraCovariationGeneratorSchema.relations[2];
        expect(alternatives.filter(labels => ![...labels].includes(Area.AffineExpressionDependence)))
            .toEqual([[Area.AlgebraicModeling,Area.IndependentVariable,Area.DependentVariable],[Area.IndependentVariable,Area.DependentVariable],[]]);
        expect(alternatives.map(labels=>AlgebraCovariationGeneratorSchema.relations[1]([...labels])))
            .toEqual(['quantitative-origin','designated-dependency','numerical-correspondence','signed-model','signed-parameters']);
    });

    it('executes all three actual reviewed target plans with precisely the authored emitted sets', () => {
        const targets=[...activeTargets,...implementationTodos];
        for (const [prefix,view,schema,proofCount] of leaves) {
            const selected=targets.filter(target=>target.id.startsWith(prefix));expect(selected).toHaveLength(1);
            for (const target of selected) {
                const result=plan(target.labels,view,target.id,schema);expect(result.supported).toBe(true);if(!result.supported)continue;
                for (let seed=0;seed<8;seed++) {
                    const draw=generatePlannedDraw({generator:new AlgebraCovariationGenerator(),viewSchema:schema,plan:result.plan,
                        sampleKey:`${target.id}#${spec.generatorId}#${view.viewId}#train#question#inst:0`,seed,attempt:1});
                    expect(new Set(draw.labels)).toEqual(new Set(target.labels));
                    expect(draw.stub?.data.kind).toBe('algebra-covariation');
                    if (draw.stub?.data.kind === 'algebra-covariation') expect(draw.stub.data.selectedRelations).toHaveLength(proofCount);
                }
                for (const [,other] of leaves) if(other.viewId!==view.viewId) expect(plan(target.labels,other).supported).toBe(false);
                expect(plan(target.labels, determination, target.id, AffineParameterDeterminationViewSchema).supported).toBe(false);
                expect(plan(target.labels, fromPairs, target.id, AffineParameterDeterminationFromPairsViewSchema).supported).toBe(false);
            }
        }
    });

    it('selects signed evidence on the approved model and interpretation routes', () => {
        const routes = [
            ['8.F.B.4-construct-linear-model~', model, AlgebraDependentEquationModelViewSchema, 'signed-model', 1],
            ['8.F.B.4-interpret-rate-and-initial-value~', parameters, AffineParameterInterpretationViewSchema, 'signed-parameters', 2]
        ] as const;
        const generator = new AlgebraCovariationGenerator();
        for (const [prefix, view, schema, source, count] of routes) {
            const targets = grade8Targets.filter(({id}) => id.startsWith(prefix));
            expect(targets).toHaveLength(count);
            for (const target of targets) {
                const match = plan(target.labels, view, target.id, schema);
                if (!match.supported) throw new Error(`Missing route for ${target.id}`);
                const draw = generatePlannedDraw({generator, viewSchema: schema, plan: match.plan, seed: 56, attempt: 1,
                    sampleKey: `${target.id}#${spec.generatorId}#${view.viewId}#train#question#inst:0`});
                expect(isSignedAffineQuantityProblem(draw.stub?.data)).toBe(true);
                expect(draw.stub?.data).toHaveProperty('source', source);
            }
        }
    });

    it('matches each active Grade 8 parameter determination to its intended view', () => {
        const routes = [
            [Area.OrderedCoordinatePair, fromPairs, AffineParameterDeterminationFromPairsViewSchema, {}],
            [Scope.TabularAlgebraicRepresentation, determination, AffineParameterDeterminationViewSchema, {representation: 'table'}],
            [Scope.GraphicalAlgebraicRepresentation, determination, AffineParameterDeterminationViewSchema, {representation: 'graph'}],
            [Scope.VerbalAlgebraicRepresentation, determination, AffineParameterDeterminationViewSchema, {representation: 'description'}]
        ] as const;
        const targets = grade8Targets.filter(({id}) => id.startsWith('8.F.B.4-determine-rate-and-initial-value~'));
        const generator = new AlgebraCovariationGenerator();
        expect(targets).toHaveLength(routes.length);
        for (const [sourceLabel, view, schema, viewConfig] of routes) {
            const selected = targets.filter(({labels}) => labels.includes(sourceLabel));
            expect(selected).toHaveLength(1);
            const target = selected[0]!;
            const match = plan(target.labels, view, target.id, schema);
            if (!match.supported) throw new Error(`Missing route for ${target.id}`);
            const draw = generatePlannedDraw({generator, viewSchema: schema, plan: match.plan, seed: 56, attempt: 1,
                sampleKey: `${target.id}#${spec.generatorId}#${view.viewId}#train#question#inst:0`});
            expect(draw.view.config).toEqual(viewConfig);
            expect(draw.labels).toEqual(finalizeAnnotationLabels([...target.labels, Area.Equation]));
            const data = draw.stub?.data;
            if (!isSignedAffineQuantityProblem(data)) throw new Error(`Missing affine witnesses for ${target.id}`);
            expect(data.source).toBe('signed-parameters');
            expect(data.parameterWitness.first.x).toBeGreaterThan(0);
            expect(data.parameterWitness.second.x).toBeGreaterThan(data.parameterWitness.first.x);

            const other = view === fromPairs
                ? [determination, AffineParameterDeterminationViewSchema] as const
                : [fromPairs, AffineParameterDeterminationFromPairsViewSchema] as const;
            expect(plan(target.labels, other[0], target.id, other[1]).supported).toBe(false);
            expect(plan(target.labels, parameters, target.id, AffineParameterInterpretationViewSchema).supported).toBe(false);
        }
    });

    it('uses relation labels for mathematics independently of Ability', () => {
        for (const labels of AlgebraCovariationGeneratorSchema.relations[2]) {
            setSeed(31);const first=generateWithLabels(new AlgebraCovariationGenerator(),[...labels,Ability.Formalization]);
            setSeed(31);expect(generateWithLabels(new AlgebraCovariationGenerator(),[...labels,Ability.Interpretation])).toEqual(first);
        }
    });

});
