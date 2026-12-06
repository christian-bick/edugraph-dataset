import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {IndependentPopulationComparisonProblem} from '../../../types/problems.ts';
import {comparisonScenes, drawComparisonIndex, drawComparisonOption, frameShifts, populationComparison} from '../comparative-samples-domain.ts';
import {ComparativeSamplesGeneratorSchema, type ComparativeSamplesGeneratorConfig} from './spec.ts';

const generatorId = 'comparative-samples';

export class ComparativeSamplesGenerator implements ProblemGenerator<IndependentPopulationComparisonProblem, ComparativeSamplesGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = ComparativeSamplesGeneratorSchema;

    generate(config: ComparativeSamplesGeneratorConfig): ProblemStub<IndependentPopulationComparisonProblem> {
        validateConfigFields(generatorId, config, ['comparison']);
        const profile = config.comparison?.profile, statistics = config.comparison?.statistics;
        if (profile !== 'independent-population-samples' || (statistics !== 'mean-mad' && statistics !== 'median-iqr')) {
            throw new GeneratorValidationError(generatorId, 'Choose an independent sample comparison and center-spread pairing.');
        }
        const scene = drawComparisonOption(comparisonScenes);
        const firstHigher = random() < 0.5;
        return {data: populationComparison(scene, statistics, drawComparisonOption(frameShifts), firstHigher, drawComparisonIndex)};
    }
}

export default new ComparativeSamplesGenerator();
