import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos as ic, spec as icActive} from '../../../spec/ccss/highschool-s-ic.ts';
import {implementationTodos as id, spec as idActive} from '../../../spec/ccss/highschool-s-id.ts';
import {
    spec as classification,
    StudyCaseClassificationViewSchema
} from '../../../visuals/views/statistics/study-case-classification/spec.ts';
import {
    spec as explanation,
    StudyRandomizationExplanationViewSchema
} from '../../../visuals/views/statistics/study-randomization-explanation/spec.ts';
import {spec} from './spec.ts';
import generator from './generator.ts';
it('keeps S-ID claim classification and both S-IC study activities distinct and gates the sample-survey Area', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    let matched = 0;
    for (const target of [...ic, ...icActive, ...id, ...idActive]) {
        for (const [view, schema] of [
            [classification, StudyCaseClassificationViewSchema],
            [explanation, StudyRandomizationExplanationViewSchema]
        ] as const) {
            const plan = planModelCompatibility(target, model, {
                viewId: view.viewId,
                generalLabels: view.generalLabels,
                schema,
                spec: view
            });
            const classify = target.id.startsWith('S-ID.C.9-') || target.id.startsWith('S-IC.B.3-recognize-'),
                explain = target.id.startsWith('S-IC.B.3-explain-');
            expect(plan.supported, target.id).toBe(view === classification ? classify : explain);
            if (!plan.supported) continue;
            const draw = generatePlannedDraw({
                generator,
                generatorSpec: spec,
                viewSchema: schema,
                viewSpec: view,
                plan: plan.plan,
                sampleKey: [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#'),
                attempt: 1,
                seed: 3
            });
            expect(draw.labels.includes(Area.SampleSurvey)).toBe(target.id.startsWith('S-IC.B.3-recognize-'));
            matched++;
        }
    }
    expect(matched).toBe(3);
});
