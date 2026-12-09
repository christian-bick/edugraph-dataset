import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-f-bf.ts';
import {implementationTodos as trig} from '../../../spec/ccss/highschool-f-tf.ts';
import {spec as v0, InvertibleFunctionPreimageViewSchema as schema0} from '../../../visuals/views/operations/invertible-function-preimage/spec.ts';
import {spec as v1, FunctionWriteInverseViewSchema as schema1} from '../../../visuals/views/operations/function-write-inverse/spec.ts';
import {spec as v2, FunctionVerifyInverseViewSchema as schema2} from '../../../visuals/views/operations/function-verify-inverse/spec.ts';
import {spec as v3, FunctionReadInverseViewSchema as schema3} from '../../../visuals/views/operations/function-read-inverse/spec.ts';
import {spec as v4, FunctionRestrictDomainViewSchema as schema4} from '../../../visuals/views/operations/function-restrict-domain/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches precisely the six planned algebraic permutations, leaving trigonometric inverses to their own profile', () => {
    const targets = [...implementationTodos, ...active].filter(row => row.id.startsWith('F-BF.B.4'));
    expect(targets.length).toBe(6);
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const leaves = [[v0, schema0, 'find-preimage'], [v1, schema1, 'write-inverse-function'],
        [v2, schema2, 'verify-inverses'], [v3, schema3, 'read-inverse-values'], [v4, schema4, 'restrict-domain']] as const;
    for (const target of [...targets, ...trig.filter(row => row.id.startsWith('F-TF.B.6'))]) {
        for (const [view, schema, fragment] of leaves) {
            const result = planModelCompatibility(target, model, {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view});
            expect(result.supported, target.id + '/' + view.viewId).toBe(targets.includes(target) && target.id.includes(fragment));
            if (!result.supported) continue;
            const key = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
            const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema: schema, viewSpec: view,
                plan: result.plan, sampleKey: key, seed: 387, attempt: 1});
            const gate = assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId, kind: 'sample',
                labels: draw.labels, resolvedAreas: draw.resolvedAreas});
            expect(gate.failures, target.id).toEqual([]);
        }
    }
});
