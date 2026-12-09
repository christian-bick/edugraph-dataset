import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-a-rei.ts';
import {implementationTodos as cnTodos, spec as cnActive} from '../../../spec/ccss/highschool-n-cn.ts';
import {implementationTodos as sseTodos, spec as sseActive} from '../../../spec/ccss/highschool-a-sse.ts';
import {implementationTodos as ifTodos, spec as ifActive} from '../../../spec/ccss/highschool-f-if.ts';
import {spec as square} from '../../../visuals/views/operations/quadratic-square-form/spec.ts';
import {spec as general} from '../../../visuals/views/operations/quadratic-formula-derivation/spec.ts';
import {spec as method, QuadraticMethodSolveViewSchema as methodSchema} from '../../../visuals/views/operations/quadratic-method-solve/spec.ts';
import {spec as classify} from '../../../visuals/views/operations/quadratic-root-classification/spec.ts';
import {spec as complex} from '../../../visuals/views/operations/quadratic-complex-roots/spec.ts';
import {spec as property} from '../../../visuals/views/operations/quadratic-form-property-reveal/spec.ts';
import {spec as theoremProof} from '../../../visuals/views/operations/quadratic-root-theorem-proof/spec.ts';
import {spec as theoremStatement} from '../../../visuals/views/operations/fundamental-theorem-statement/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches every B.4 permutation and the identical N-CN.C.7 source to its intended leaf', () => {
    const targets = [...implementationTodos, ...active].filter(row => row.id.startsWith('A-REI.B.4'));
    expect(targets.length).toBe(9);
    const twin = [...cnTodos, ...cnActive].find(row => row.id.startsWith('N-CN.C.7-'))!;
    expect(twin.labels).toEqual(targets.find(row => row.id.includes('write-complex'))!.labels);
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    for (const target of [...targets, twin]) {
        const wanted = target.labels.includes(Ability.ProcedureApplicability) ? method
            : target.labels.includes(Ability.ProcedureDerivation) ? general : target.labels.includes(Ability.ConceptClassification) ? classify
            : target.labels.includes(Area.ConstraintTransformationLogic) ? square : complex;
        const independent = generateWithLabels(generator, target.labels, spec);
        expect(independent?.data.a).not.toBe(0);
        for (const view of [method, general, classify, square, complex, property, theoremProof]) {
            const viewSchema = view === method ? methodSchema : {};
            const result = planModelCompatibility(target, model, {viewId: view.viewId, generalLabels: view.generalLabels, schema: viewSchema, spec: view});
            expect(result.supported, target.id + ' / ' + view.viewId).toBe(view === wanted);
            if (!result.supported) continue;
            const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
            const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema, viewSpec: view,
                plan: result.plan, sampleKey, seed: 387, attempt: 1});
            const gate = assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId, kind: 'sample',
                labels: draw.labels, resolvedAreas: draw.resolvedAreas});
            expect(gate.failures, target.id).toEqual([]);
        }
    }
});

it('gives the written quadratic proof its general complex certificate and keeps the general theorem statement separate', () => {
    const targets = [...cnActive, ...cnTodos].filter(row => row.id.startsWith('N-CN.C.9-'));
    expect(targets.length).toBe(2);
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    for (const target of targets) {
        const proof = target.id.includes('prove-quadratic-case');
        for (const view of [method, general, classify, square, complex, property, theoremProof]) {
            const schema = view === method ? methodSchema : {};
            const result = planModelCompatibility(target, model, {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view});
            expect(result.supported, target.id + '/' + view.viewId).toBe(proof && view === theoremProof);
            if (!result.supported) continue;
            const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
            const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema: schema, viewSpec: view,
                plan: result.plan, sampleKey, seed: 387, attempt: 1});
            expect(draw.stub?.data.general.field).toBe('complex');
            expect(draw.labels).toContain(Ability.TextualArticulation);
            expect(assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId, kind: 'sample',
                labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
        }
        if (proof) expect(planModelCompatibility(target, model, {viewId: theoremStatement.viewId,
            generalLabels: theoremStatement.generalLabels, schema: {}, spec: theoremStatement}).supported).toBe(false);
    }
});

it('matches only the two bare function-property tasks and leaves the contextual F-IF targets to their own leaf', () => {
    const algebra = [...sseActive, ...sseTodos].filter(t => /^A-SSE\.B\.3[ab]-/.test(t.id));
    const contextual = [...ifActive, ...ifTodos].filter(t => t.id.startsWith('F-IF.C.8a-'));
    expect(algebra).toHaveLength(2);
    expect(contextual).toHaveLength(2);
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    for (const target of [...algebra, ...contextual]) {
        for (const view of [method, general, classify, square, complex, property]) {
            const viewSchema = view === method ? methodSchema : {};
            const result = planModelCompatibility(target, model, {viewId: view.viewId, generalLabels: view.generalLabels, schema: viewSchema, spec: view});
            expect(result.supported, target.id + ' / ' + view.viewId).toBe(algebra.includes(target) && view === property);
            if (!result.supported) continue;
            const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
            const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema, viewSpec: view,
                plan: result.plan, sampleKey, seed: 387, attempt: 1});
            const gate = assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId, kind: 'sample',
                labels: draw.labels, resolvedAreas: draw.resolvedAreas});
            expect(gate.failures).toEqual([]);
            expect(generateWithLabels(generator, target.labels, spec)?.data.functionIdentity?.right)
                .toBe(target.labels.includes(Area.FunctionZeros) ? 'linear-product' : 'vertex-form');
        }
    }
});
