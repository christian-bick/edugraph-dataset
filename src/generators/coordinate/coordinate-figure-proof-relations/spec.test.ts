import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-g-gpe.ts';
import {
    CoordinateFigureProofViewSchema as schema,
    spec as view
} from '../../../visuals/views/coordinate/coordinate-figure-proof/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches only the approved coordinate permutations', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view};
    let matches = 0;
    for (const target of [...implementationTodos, ...active]) {
        const wanted = target.id.startsWith('G-GPE.B.4-');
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
        expect(target.labels).not.toContain(Scope.DisproofByCounterexample);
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
    expect(matches).toBe(3);
});
