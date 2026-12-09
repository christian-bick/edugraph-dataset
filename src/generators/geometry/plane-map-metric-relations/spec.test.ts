import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-g-co.ts';
import {
    spec as view,
    PlaneIsometryClassificationViewSchema as schema
} from '../../../visuals/views/geometry/plane-isometry-classification/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('routes just the requested plane-isometry-classification tasks with complete annotations', () => {
    let count = 0;
    for (const target of [...implementationTodos, ...active]) {
        const result = planModelCompatibility(
            target,
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec},
            {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view}
        );
        expect(result.supported, target.id).toBe(target.id.startsWith('G-CO.A.2-classify-plane-isometries'));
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
        count++;
    }
    expect(count).toBe(1);
});
