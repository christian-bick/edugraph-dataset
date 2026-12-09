import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-g-srt.ts';
import {
    spec as proof,
    TriangleCriterionProofViewSchema as proofSchema
} from '../../../visuals/views/geometry/triangle-criterion-proof/spec.ts';
import {
    spec as solve,
    TriangleCriterionSolveViewSchema as solveSchema
} from '../../../visuals/views/geometry/triangle-criterion-solve/spec.ts';
import {spec} from './spec.ts';
import generator from './generator.ts';
it('exclusively routes all twelve criterion applications by the requested task', () => {
    let matched = 0;
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    for (const target of [...implementationTodos, ...active]) {
        for (const [view, schema] of [
            [proof, proofSchema],
            [solve, solveSchema]
        ] as const) {
            const result = planModelCompatibility(target, model, {
                viewId: view.viewId,
                generalLabels: view.generalLabels,
                schema,
                spec: view
            });
            expect(result.supported, target.id).toBe(
                target.id.startsWith(view === proof ? 'G-SRT.B.5-prove-' : 'G-SRT.B.5-solve-')
            );
            if (!result.supported) continue;
            const draw = generatePlannedDraw({
                generator,
                generatorSpec: spec,
                viewSchema: schema,
                viewSpec: view,
                plan: result.plan,
                sampleKey: [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#'),
                attempt: 1,
                seed: 87
            });
            expect(
                assessLabelDependencyCoverage({
                    generatorId: spec.generatorId,
                    viewId: view.viewId,
                    kind: 'sample',
                    labels: draw.labels,
                    resolvedAreas: draw.resolvedAreas
                }).failures
            ).toEqual([]);
            matched++;
        }
    }
    expect(matched).toBe(12);
});
