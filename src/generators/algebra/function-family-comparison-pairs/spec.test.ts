import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {spec as hs, implementationTodos} from '../../../spec/ccss/highschool-f-if.ts';
import {spec as grade8} from '../../../spec/ccss/grade-08.ts';
import {
    spec as view,
    RepresentedFunctionFamilyComparisonViewSchema as schema
} from '../../../visuals/views/operations/represented-function-family-comparison/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';
it('resolves all six distinct forms for each new family without adding an affine comparison candidate', () => {
    let matched = 0;
    for (const target of [...hs, ...implementationTodos, ...grade8]) {
        const result = planModelCompatibility(
            target,
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec},
            {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view}
        );
        expect(result.supported, target.id).toBe(
            target.id.startsWith('F-IF.C.9-compare-represented-functions') &&
                !target.labels.includes(Area.AverageRateOfChange)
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
            seed: 53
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
    expect(matched).toBe(30);
});
