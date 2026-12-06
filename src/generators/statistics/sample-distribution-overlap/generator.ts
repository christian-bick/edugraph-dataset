import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DistributionOverlapProblem} from '../../../types/problems.ts';
import {comparisonScenes, drawComparisonOption, overlapComparison, overlapShifts} from '../comparative-samples-domain.ts';
import {SampleDistributionOverlapGeneratorSchema, type SampleDistributionOverlapGeneratorConfig} from './spec.ts';

const generatorId = 'sample-distribution-overlap';

export class SampleDistributionOverlapGenerator implements ProblemGenerator<DistributionOverlapProblem, SampleDistributionOverlapGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = SampleDistributionOverlapGeneratorSchema;

    generate(config: SampleDistributionOverlapGeneratorConfig): ProblemStub<DistributionOverlapProblem> {
        validateConfigFields(generatorId, config, ['comparison']);
        const profile = config.comparison?.profile, statistics = config.comparison?.statistics;
        if (profile !== 'spread-scaled-overlap' || (statistics !== 'mean-mad' && statistics !== 'median-iqr')) {
            throw new GeneratorValidationError(generatorId, 'Choose an overlap comparison and center-spread pairing.');
        }
        const scene = drawComparisonOption(comparisonScenes);
        const firstHigher = random() < 0.5;
        return {data: overlapComparison(scene, statistics, drawComparisonOption(overlapShifts), drawComparisonOption([0, 1] as const), firstHigher)};
    }
}
