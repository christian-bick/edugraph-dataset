import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isChanceVocabularyProblem} from '../../../types/problem-guards/chance-process.ts';
import {ChanceLikelihoodGenerator} from './generator.ts';
import {ChanceLikelihoodGeneratorSchema} from './spec.ts';

it('resolves its exact mathematical bundle', () => {
    const labels = [Area.ProbabilityModel];
    const sample = generateWithLabels(new ChanceLikelihoodGenerator(), labels);
    expect(sample?.data.profile).toBe('interpret-likelihood');
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});

it('selects only the requested event, sample-space and experiment claims for the vocabulary projection', () => {
    const labels = [Area.RandomExperiment, Area.SampleSpace, Area.ProbabilityEvent];
    const sample = generateWithLabels(new ChanceLikelihoodGenerator(), labels);
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
    expect(isChanceVocabularyProblem(sample?.data)).toBe(true);
});

it('reserves the same-spinner tuple for an explicit complete mathematical request', () => {
    const select = (labels: string[]) => normalizeSchemaChoices(ChanceLikelihoodGeneratorSchema, labels, 'generator')[0]!.alternatives;
    expect(select([]).map(choice => choice.labels)).toEqual([[Area.ProbabilityModel]]);
    expect(select([Area.SampleSpace, Area.ProbabilityEvent])).toEqual([]);
    expect(select([Area.RandomExperiment, Area.ProbabilityEvent])).toEqual([]);
    expect(select([Area.RandomExperiment, Area.SampleSpace])).toEqual([]);
    expect(select([Area.ProbabilityModel, Area.RandomExperiment, Area.SampleSpace, Area.ProbabilityEvent])).toEqual([]);
});
