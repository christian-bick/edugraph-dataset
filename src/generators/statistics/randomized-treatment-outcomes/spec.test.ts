import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-s-ic.ts';
import {
    TreatmentOutcomeComparisonViewSchema as schema,
    spec as view
} from '../../../visuals/views/statistics/treatment-outcome-comparison/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches only the approved statistical permutations', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view};
    let matches = 0;
    for (const target of [...implementationTodos, ...active]) {
        const wanted = target.id.startsWith('S-IC.B.5-compare-');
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

import {
    spec as significance,
    TreatmentRandomizationTestViewSchema
} from '../../../visuals/views/statistics/treatment-randomization-test/spec.ts';
it('routes the significance decision to the dedicated randomization leaf', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    const leaf = {
        viewId: significance.viewId,
        generalLabels: significance.generalLabels,
        schema: TreatmentRandomizationTestViewSchema,
        spec: significance
    };
    for (const t of [...implementationTodos, ...active])
        expect(planModelCompatibility(t, model, leaf).supported).toBe(t.id.startsWith('S-IC.B.5-assess-'));
});
