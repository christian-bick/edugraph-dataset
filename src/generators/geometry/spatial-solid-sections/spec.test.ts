import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {spec as hs, implementationTodos} from '../../../spec/ccss/highschool-g-gmd.ts';
import {spec as grade7} from '../../../spec/ccss/grade-07.ts';
import {
    spec as view,
    SpatialSectionDescriptionViewSchema as schema
} from '../../../visuals/views/shape/spatial-section-description/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';
it('serves exactly the five additional slice families while keeping both Grade 7 tasks on the rectangular owner', () => {
    let matched = 0;
    for (const target of [...grade7, ...hs, ...implementationTodos]) {
        const result = planModelCompatibility(
            target,
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec},
            {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view}
        );
        expect(result.supported, target.id).toBe(
            target.id.startsWith('G-GMD.B.4-identify-plane-sections') &&
                !target.labels.includes(Area.RectangularPrism) &&
                !target.labels.includes(Area.Rectangle)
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
    expect(matched).toBe(5);
});
