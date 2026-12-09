import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-s-ic.ts';
import {
    SimulatedMarginConstructionViewSchema as schema,
    spec as view
} from '../../../visuals/views/statistics/simulated-margin-construction/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches only the approved statistical permutations', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view};
    let matches = 0;
    for (const target of [...implementationTodos, ...active]) {
        const wanted = target.id.startsWith('S-IC.B.4-develop-');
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
        expect(draw.stub?.data.statistic).toBeDefined();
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
    expect(matches).toBe(2);
});
