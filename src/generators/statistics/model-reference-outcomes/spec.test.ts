import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-s-ic.ts';
import {
    spec as view,
    ModelConsistencyJudgmentViewSchema as schema
} from '../../../visuals/views/statistics/model-consistency-judgment/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';
it('matches only the two generating model judgments and enforces the correct evidence on each draw', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec},
        leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view};
    let matched = 0;
    for (const target of [...implementationTodos, ...active]) {
        const result = planModelCompatibility(target, model, leaf);
        expect(result.supported, target.id).toBe(target.id.startsWith('S-IC.A.2-'));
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
        expect(draw.labels.includes(Area.SamplingSimulation)).toBe(target.labels.includes(Scope.SimulationEvidence));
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
    expect(matched).toBe(2);
});
