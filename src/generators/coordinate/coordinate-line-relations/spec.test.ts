import {Ability} from 'edugraph-ts';
import {
    spec as theorem,
    EuclideanTheoremProofViewSchema as theoremSchema
} from '../../../visuals/views/geometry/euclidean-theorem-proof/spec.ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-g-gpe.ts';
import {
    SlopeCriterionApplicationViewSchema as schema,
    spec as view
} from '../../../visuals/views/coordinate/slope-criterion-application/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches only the approved coordinate permutations', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view};
    let matches = 0;
    for (const target of [...implementationTodos, ...active]) {
        const wanted = target.id.startsWith('G-GPE.B.5-use-');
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
        expect(draw.stub?.data.relation).toBeDefined();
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

it('routes both general theorems exclusively to a written proof', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const leaf = {viewId: theorem.viewId, generalLabels: theorem.generalLabels, schema: theoremSchema, spec: theorem};
    const targets = [...implementationTodos, ...active].filter(t => t.id.startsWith('G-GPE.B.5-'));
    expect(targets.length).toBe(4);
    for (const target of targets)
        expect(planModelCompatibility(target, model, leaf).supported).toBe(
            target.labels.includes(Ability.DeductiveReasoning)
        );
});
