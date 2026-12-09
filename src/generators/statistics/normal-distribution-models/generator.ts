import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {FittedNormalDistributionProblem} from '../../../types/descriptive-distribution-problems.ts';
import {drawComparisonOption} from '../comparative-samples-domain.ts';
import {summarizeDistribution} from '../descriptive-distribution-summaries.ts';
import {NormalDistributionModelsGeneratorSchema, type NormalDistributionModelsGeneratorConfig} from './spec.ts';

const examples = {
    'bell-shaped': [-2, -1, -1, 0, 0, 0, 0, 0, 0, 1, 1, 2],
    'right-skewed': [0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 5, 9],
    'two-peaked': [-5, -4, -4, -4, -3, -3, 3, 3, 4, 4, 4, 5]
} as const;
const contexts = [
    {population: 'plants of this variety', quantity: 'stem heights', unit: 'cm'},
    {population: 'runs on this course', quantity: 'completion times', unit: 'seconds'},
    {population: 'measurements from this machine', quantity: 'cut lengths', unit: 'mm'}
] as const;

export class NormalDistributionModelsGenerator implements ProblemGenerator<FittedNormalDistributionProblem, NormalDistributionModelsGeneratorConfig> {
    type = 'statistics' as const;
    schema = NormalDistributionModelsGeneratorSchema;

    generate(config: NormalDistributionModelsGeneratorConfig) {
        validateConfigFields('normal-distribution-models', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('normal-distribution-models', 'Choose a normal model task.');
        const shape = profile === 'assess' ? drawComparisonOption(['bell-shaped', 'right-skewed', 'two-peaked'] as const) : 'bell-shaped';
        const mean = drawComparisonOption([45, 48, 52, 56, 60, 64, 70, 75]);
        const scale = drawComparisonOption([2, 4, 6, 8]);
        const summary = summarizeDistribution(examples[shape].map(value => mean + scale * value));
        const interval = {
            kind: drawComparisonOption(['below', 'above', 'between'] as const),
            lowerZ: drawComparisonOption([-2, -1.5, -1, 0]),
            upperZ: drawComparisonOption([0.5, 1, 1.5, 2])
        };
        const data = {profile, ...drawComparisonOption(contexts), summary, shape, interval};
        return {data};
    }
}

export default new NormalDistributionModelsGenerator();
