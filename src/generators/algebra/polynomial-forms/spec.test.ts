import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-a-apr.ts';
import {implementationTodos as sseTodos, spec as sseActive} from '../../../spec/ccss/highschool-a-sse.ts';
import {spec as structural} from '../../../visuals/views/operations/algebra-identify-structural-rewrite/spec.ts';
import {FactoredPolynomialZerosViewSchema as viewSchema, spec as view} from '../../../visuals/views/operations/factored-polynomial-zeros/spec.ts';
import {spec as proof} from '../../../visuals/views/operations/polynomial-identity-proof/spec.ts';
import {spec as consequence} from '../../../visuals/views/operations/polynomial-identity-consequence/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('selects the factor-to-zeros task and enforces the real sample annotation contract', () => {
    const target = [...implementationTodos, ...activeTargets].find(row => row.id.startsWith('A-APR.B.3-identify-zeros-from-factors'))!;
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const display = {viewId: view.viewId, generalLabels: view.generalLabels, schema: viewSchema, spec: view};
    const expected = [Area.PolynomialExpressionDependence, Area.PolynomialFactorTheorem, Area.FunctionZeros,
        Scope.SingleVariable, Ability.LogicalInference];
    expect([...target.labels].sort()).toEqual(expected.sort());
    const result = planModelCompatibility(target, model, display);
    if (!result.supported) throw Error(result.reason);
    const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
    const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema, viewSpec: view,
        plan: result.plan, sampleKey, seed: 387, attempt: 1});
    expect(assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId,
        kind: 'sample', labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
    expect(generateWithLabels(generator, target.labels, spec)?.data.sourceForm).toBe('factored');
    for (const other of [...implementationTodos, ...activeTargets].filter(row => row.id.startsWith('A-APR.B.2-')
        || row.id.startsWith('A-APR.B.3-sketch') || row.id.startsWith('A-APR.C.4-'))) {
        expect(planModelCompatibility(other, model, display).supported).toBe(false);
    }
});

it('matches only the requested identity leaf, including its selected general or numerical evidence', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const targets = [...implementationTodos, ...activeTargets].filter(row => row.id.startsWith('A-APR.C.4-'));
    expect(targets.length).toBe(3);
    for (const target of targets) {
        const wanted = target.labels.includes(Ability.DeductiveReasoning) ? proof : consequence;
        for (const renderer of [view, proof, consequence]) {
            const result = planModelCompatibility(target, model, {viewId: renderer.viewId,
                generalLabels: renderer.generalLabels, spec: renderer, schema: {}});
            expect(result.supported).toBe(renderer === wanted);
            if (!result.supported) continue;
            const sampleKey = [target.id, spec.generatorId, renderer.viewId, 'train', 'question', 'inst:0'].join('#');
            const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema: {}, viewSpec: renderer,
                plan: result.plan, sampleKey, seed: 387, attempt: 1});
            expect(assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: renderer.viewId,
                kind: 'sample', labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
            expect(generateWithLabels(generator, target.labels, spec)?.data.integerConsequence.specialization !== null)
                .toBe(target.labels.includes(Area.NumericSubstitution));
        }
    }
});

it('routes the structural rows to their polynomial patterns and leaves linear distribution to the affine source', () => {
    const targets = [...sseActive, ...sseTodos].filter(row => row.id.startsWith('A-SSE.A.2-identify-structural-rewrite'));
    expect(targets.length).toBe(4);
    for (const target of targets) {
        const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
        const result = planModelCompatibility(target, model, {viewId: structural.viewId,
            generalLabels: structural.generalLabels, spec: structural, schema: {}});
        expect(result.supported).toBe(!target.labels.includes(Area.DistributingLinearCombinations));
        if (!result.supported) continue;
        const sampleKey = [target.id, spec.generatorId, structural.viewId, 'train', 'question', 'inst:0'].join('#');
        const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema: {}, viewSpec: structural,
            plan: result.plan, sampleKey, seed: 387, attempt: 1});
        expect(assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: structural.viewId,
            kind: 'sample', labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
        const pattern = target.labels.includes(Area.BinomialSquareIdentities) ? 'binomial-square'
            : target.labels.includes(Area.DifferenceOfSquaresIdentity) ? 'difference-of-squares' : 'product-expansion';
        expect(generateWithLabels(generator, target.labels, spec)?.data.structuralRewrite.kind).toBe(pattern);
    }
});
