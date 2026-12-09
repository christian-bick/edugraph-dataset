import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {
    getAcceptedGeneratorProblemTypes,
    getGeneratorProblemType,
    getViewToProblemTypeMap
} from '../../../lib/type-parser.ts';
import {spec} from './spec.ts';
import {SampleParameterEstimatesGenerator} from './generator.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {
    spec as explanation,
    SampleInferenceExplanationViewSchema
} from '../../../visuals/views/statistics/sample-inference-explanation/spec.ts';
import {
    spec as estimation,
    SamplePopulationInferenceViewSchema
} from '../../../visuals/views/statistics/sample-population-inference/spec.ts';
import {spec as grade7} from '../../../spec/ccss/grade-07.ts';
import {spec as highSchool, implementationTodos} from '../../../spec/ccss/highschool-s-ic.ts';

it('declares the procedure and only the payload accepted by its view', () => {
    expect(spec.generalLabels).toEqual([Area.ParameterEstimation, Area.SimpleRandomSampling]);
    expect(getGeneratorProblemType(spec.generatorId)).toBe('SampleParameterEstimateProblem');
    expect(getAcceptedGeneratorProblemTypes(getViewToProblemTypeMap()['sample-population-inference']!)).toEqual([
        'SampleParameterEstimateProblem'
    ]);
});

it('preserves the two equivalent estimates and selects both statistic and parameter labels only for the explanation', () => {
    const generator = new SampleParameterEstimatesGenerator(),
        model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    let matched = 0;
    for (const target of [...grade7, ...highSchool, ...implementationTodos].filter(
        t => t.id.startsWith('7.SP.A.') || t.id.startsWith('S-IC.')
    )) {
        for (const [view, schema] of [
            [explanation, SampleInferenceExplanationViewSchema],
            [estimation, SamplePopulationInferenceViewSchema]
        ] as const) {
            const result = planModelCompatibility(target, model, {
                viewId: view.viewId,
                generalLabels: view.generalLabels,
                schema,
                spec: view
            });
            const explains = target.id.startsWith('S-IC.A.1-');
            const estimates =
                target.id.startsWith('S-IC.B.4-estimate-') || target.id.startsWith('7.SP.A.2-infer-population-');
            expect(result.supported, target.id).toBe(view === explanation ? explains : estimates);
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
            expect(draw.labels.includes(Area.SampleStatistic)).toBe(explains);
            expect(draw.labels.includes(Area.PopulationParameter)).toBe(explains);
            expect(Boolean(draw.stub?.data.inference)).toBe(explains);
            matched++;
        }
    }
    expect(matched).toBe(3);
});
