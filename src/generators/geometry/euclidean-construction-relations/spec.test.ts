import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-g-co.ts';
import {implementationTodos as circleTodos, spec as circleActive} from '../../../spec/ccss/highschool-g-c.ts';
import {
    EuclideanConstructionDrawingViewSchema as schema,
    spec as view
} from '../../../visuals/views/geometry/euclidean-construction-drawing/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('routes all 36 approved basic, polygon and circle construction permutations', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view};
    let matches = 0;
    for (const target of [...implementationTodos, ...active, ...circleTodos, ...circleActive]) {
        const wanted = /^G-CO\.D\.1[23]-|^G-C\.A\.(3-construct-|4-construct-tangent)/.test(target.id);
        const result = planModelCompatibility(target, model, leaf);
        expect(result.supported, target.id).toBe(wanted);
        if (!result.supported) continue;
        matches++;
        const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
        const draw = generatePlannedDraw({
            generator,
            generatorSpec: spec,
            viewSchema: schema,
            viewSpec: view,
            plan: result.plan,
            sampleKey,
            seed: 87,
            attempt: 1
        });
        expect(draw.stub?.data.method).toBe(target.labels.includes(Scope.FoldingPaper) ? 'fold' : 'straightedge-compass');
        expect(
            assessLabelDependencyCoverage({
                generatorId: spec.generatorId,
                viewId: view.viewId,
                kind: 'sample',
                labels: draw.labels,
                resolvedAreas: draw.resolvedAreas
            }).failures
        ).toEqual([]);
    }
    expect(matches).toBe(36);
});
