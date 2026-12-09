import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ComparativeDistributionProblem} from '../../../types/descriptive-distribution-problems.ts';
import {drawComparisonOption} from '../comparative-samples-domain.ts';
import {summarizeDistribution} from '../descriptive-distribution-summaries.ts';
import {ComparativeNumericalDistributionsGeneratorSchema, type ComparativeNumericalDistributionsGeneratorConfig} from './spec.ts';

export class ComparativeNumericalDistributionsGenerator implements ProblemGenerator<ComparativeDistributionProblem, ComparativeNumericalDistributionsGeneratorConfig> {
    type = 'statistics' as const;
    schema = ComparativeNumericalDistributionsGeneratorSchema;

    generate(config: ComparativeNumericalDistributionsGeneratorConfig) {
        validateConfigFields('comparative-numerical-distributions', config, ['comparison', 'extreme']);
        const strategy = config.comparison?.statistics;
        if (strategy !== 'mean-sd' && strategy !== 'median-iqr') {
            throw new GeneratorValidationError('comparative-numerical-distributions', 'Choose a center and spread pair.');
        }
        const offset = drawComparisonOption([8, 12, 14, 16, 20, 24, 28]);
        const context = drawComparisonOption(['seedling', 'race'] as const);
        const firstScale = drawComparisonOption([1, 2]);
        const firstHigher = random() < 0.5;
        const centerDifference = drawComparisonOption([2, 3, 5]);
        const shape = strategy === 'mean-sd' ? 'roughly symmetric' : 'right-skewed';
        const pattern = strategy === 'mean-sd'
            ? [-3, -2, -1, -1, 0, 0, 0, 1, 1, 2, 3]
            : [0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 6];
        const first = summarizeDistribution(pattern.map(v => offset + v * firstScale + (firstHigher ? centerDifference : 0)));
        const second = summarizeDistribution(pattern.map(v => offset + v * (3 - firstScale) + (firstHigher ? 0 : centerDifference)));
        const group = drawComparisonOption([0, 1] as const);
        const groups = [first, second] as const;
        const value = groups[group].values.at(-1)! + drawComparisonOption([8, 13, 17, 26]);
        const retained = summarizeDistribution([...groups[group].values, value]);
        const data: ComparativeDistributionProblem = {
            context, strategy, shape, groups, extreme: config.extreme ? {group, value, retained} : null
        };
        return {data};
    }
}

export default new ComparativeNumericalDistributionsGenerator();
