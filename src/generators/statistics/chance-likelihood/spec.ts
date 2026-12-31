import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {chanceProfileSchema} from '../chance-profile-schema.ts';

export const spec: GeneratorSpec = {generatorId: 'chance-likelihood', generalLabels: []};

const modelLabels = [Area.ProbabilityModel] as const;
const subsetLabels = [Area.RandomExperiment, Area.SampleSpace, Area.ProbabilityEvent] as const;
const {profile: [supported, resolveProfile]} = chanceProfileSchema([
    [modelLabels, 'interpret-likelihood'],
    [subsetLabels, 'same-spinner-subsets']
]);

export const ChanceLikelihoodGeneratorSchema = {
    // Completing a partial request may select the legacy model. The event tuple needs its full exact bundle.
    profile: [supported, resolveProfile, [modelLabels]]
} as const;

export type ChanceLikelihoodGeneratorConfig = ConfigFromSchema<typeof ChanceLikelihoodGeneratorSchema>;
