import {Scope} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {drawPopulationSample} from '../../../generators/statistics/population-sampling-draw.ts';
import {PopulationSamplesGenerator} from '../../../generators/statistics/population-samples/generator.ts';
import {spec as repeatedProducer} from '../../../generators/statistics/population-samples/spec.ts';
import {PopulationSampleObservationsGenerator} from '../../../generators/statistics/population-sample-observations/generator.ts';
import {spec as explainProducer} from '../../../generators/statistics/population-sample-observations/spec.ts';
import {PopulationSamplingFramesGenerator} from '../../../generators/statistics/population-sampling-frames/generator.ts';
import {spec as compareProducer} from '../../../generators/statistics/population-sampling-frames/spec.ts';
import {SimpleRandomRosterSamplesGenerator} from '../../../generators/statistics/simple-random-roster-samples/generator.ts';
import {spec as randomProducer} from '../../../generators/statistics/simple-random-roster-samples/spec.ts';
import {SampleParameterEstimatesGenerator} from '../../../generators/statistics/sample-parameter-estimates/generator.ts';
import {spec as inferProducer} from '../../../generators/statistics/sample-parameter-estimates/spec.ts';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {isPopulationSamplingProblem} from '../../../types/problem-guards/population-sampling.ts';
import type {PopulationSamplingProblem, PopulationSamplingProfile, ViewTypeMap} from '../../../types/problems.ts';
import {RandomSamplingExplanationViewSchema, spec as randomView} from './random-sampling-explanation/spec.ts';
import {RandomSamplingExplanationCore} from './random-sampling-explanation/view.tsx';
import {RepeatedSampleEstimatesViewSchema, spec as repeatedView} from './repeated-sample-estimates/spec.ts';
import {RepeatedSampleEstimatesCore} from './repeated-sample-estimates/view.tsx';
import {SamplePopulationExplanationViewSchema, spec as explainView} from './sample-population-explanation/spec.ts';
import {SamplePopulationExplanationCore} from './sample-population-explanation/view.tsx';
import {SamplePopulationInferenceViewSchema, spec as inferView} from './sample-population-inference/spec.ts';
import {SamplePopulationInferenceCore} from './sample-population-inference/view.tsx';
import {SampleRepresentativenessViewSchema, spec as compareView} from './sample-representativeness/spec.ts';
import {SampleRepresentativenessCore} from './sample-representativeness/view.tsx';

const rows = [
    {target: '7.SP.A.1-explain-sample-to-population-inference', view: explainView, schema: SamplePopulationExplanationViewSchema,
        profiles: ['explain'], generator: new PopulationSampleObservationsGenerator(), producer: explainProducer},
    {target: '7.SP.A.1-judge-representativeness', view: compareView, schema: SampleRepresentativenessViewSchema,
        profiles: ['compare'], generator: new PopulationSamplingFramesGenerator(), producer: compareProducer},
    {target: '7.SP.A.1-explain-random-sampling', view: randomView, schema: RandomSamplingExplanationViewSchema,
        profiles: ['random'], generator: new SimpleRandomRosterSamplesGenerator(), producer: randomProducer},
    {target: '7.SP.A.2-infer-population-characteristic', view: inferView, schema: SamplePopulationInferenceViewSchema,
        profiles: ['infer'], generator: new SampleParameterEstimatesGenerator(), producer: inferProducer},
    {target: '7.SP.A.2-generate-repeated-estimates', view: repeatedView, schema: RepeatedSampleEstimatesViewSchema,
        profiles: ['repeated-roster', 'repeated-model'], generator: new PopulationSamplesGenerator(), producer: repeatedProducer}
] as const;
const targets = [...implementationTodos, ...activeTargets].filter(target => rows.some(row => row.target === target.id.split('~')[0]));

export function samplingFixture(profile: PopulationSamplingProfile, seed: string | number = 'sample-view'): PopulationSamplingProblem {
    setSeed(seed);
    return drawPopulationSample(profile).data;
}

export function samplingMarkup(data: PopulationSamplingProblem, isSolutionView: boolean, seed = 2): string {
    const payload = <View extends keyof ViewTypeMap>(viewId: View, data: ViewTypeMap[View]): ViewRenderPayload<View> => ({
        viewId, problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed, isSolutionView
    });
    switch (data.profile) {
        case 'explain': return renderToStaticMarkup(<SamplePopulationExplanationCore payload={payload('sample-population-explanation', data)} />);
        case 'compare': return renderToStaticMarkup(<SampleRepresentativenessCore payload={payload('sample-representativeness', data)} />);
        case 'random': return renderToStaticMarkup(<RandomSamplingExplanationCore payload={payload('random-sampling-explanation', data)} />);
        case 'infer': return renderToStaticMarkup(<SamplePopulationInferenceCore payload={payload('sample-population-inference', data)} />);
        case 'repeated-roster':
        case 'repeated-model': return renderToStaticMarkup(<RepeatedSampleEstimatesCore config={{simulated: data.profile === 'repeated-model'}}
            payload={payload('repeated-sample-estimates', data)} />);
    }
}

describe('population sampling matching and question evidence', () => {
    it('matches each of the six approved variants only to its authored view and evidence source', () => {
        expect(targets).toHaveLength(6);
        for (const row of rows) {
            const {producer, generator} = row;
            const profiles = new Set<string>();
            for (const target of targets) {
                const result = planCompatibility({
                    identity: {targetId: target.id, generatorId: producer.generatorId, viewId: row.view.viewId},
                    targetLabels: target.labels, generatorLabels: producer.generalLabels, viewLabels: row.view.generalLabels,
                    viewRules: row.view.compatibility,
                    fields: [...normalizeSchemaChoices(generator.schema, target.labels, 'generator'),
                        ...normalizeSchemaChoices(row.schema, target.labels, 'view')]
                });
                expect(result.supported, target.id).toBe(target.id.split('~')[0] === row.target);
                if (!result.supported) continue;
                const draw = generatePlannedDraw({generator, viewSchema: row.schema, plan: result.plan,
                    sampleKey: `${target.id}#${producer.generatorId}#${row.view.viewId}#train#question#inst:0`, seed: 6, attempt: 1});
                const data: unknown = draw.stub?.data;
                if (!isPopulationSamplingProblem(data)) throw Error('A planned draw must supply complete sampling evidence.');
                expect(new Set(draw.labels)).toEqual(new Set(target.labels));
                expect(draw.labels.includes(Scope.SimulationEvidence)).toBe(data.profile === 'repeated-model');
                profiles.add(data.profile);
            }
            expect(profiles).toEqual(new Set(row.profiles));
        }
    });

    it.each([
        ['explain', 'sampling-given-finding', 'Observed sample.'],
        ['compare', 'sampling-designs', 'could distort the conclusion'],
        ['random', 'sampling-roster', 'sampling-possible-imbalance'],
        ['infer', 'sampling-records', 'sampling-estimate-work'],
        ['repeated-roster', 'sampling-digit-tape', 'sampling-completed-samples'],
        ['repeated-model', 'sampling-model-rule', 'sampling-estimate-spread']
    ] as const)('shows %s evidence before revealing the reasoning', (profile, given, answer) => {
        const data = samplingFixture(profile);
        const question = samplingMarkup(data, false);
        const solution = samplingMarkup(data, true);
        expect(question).toContain(given);
        expect(question).not.toContain('sampling-solution');
        expect(question).not.toContain(answer);
        expect(solution).toContain('sampling-solution');
        expect(solution).toContain(answer);
    });

    it('does not make the correct sampling plan depend on its display position', () => {
        const data = samplingFixture('compare');
        expect(samplingMarkup(data, true, 1)).toContain('<strong>Plan B</strong>');
        expect(samplingMarkup(data, true, 2)).toContain('<strong>Plan A</strong>');
    });

    it('does not present a simulated model as a measured roster', () => {
        expect(samplingMarkup(samplingFixture('repeated-model'), true)).not.toContain('sampling-roster');
        expect(samplingMarkup(samplingFixture('repeated-roster'), true)).not.toContain('sampling-model-rule');
    });
});
