import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ComparativeSamplesProblem} from '../../../types/problems.ts';
import {comparisonScenes, frameShifts, overlapComparison, overlapShifts, populationComparison} from './domain.ts';
import {ComparativeSamplesGeneratorSchema, type ComparativeSamplesGeneratorConfig} from './spec.ts';

const generatorId = 'comparative-samples';
const drawIndex = (size: number) => Math.floor(random() * size);
const pick = <T>(values: readonly T[]): T => values[drawIndex(values.length)]!;

export class ComparativeSamplesGenerator implements ProblemGenerator<ComparativeSamplesProblem, ComparativeSamplesGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = ComparativeSamplesGeneratorSchema;

    generate(config: ComparativeSamplesGeneratorConfig): ProblemStub<ComparativeSamplesProblem> {
        validateConfigFields(generatorId, config, ['comparison']);
        const profile = config.comparison?.profile, statistics = config.comparison?.statistics;
        if ((profile !== 'spread-scaled-overlap' && profile !== 'independent-population-samples')
            || (statistics !== 'mean-mad' && statistics !== 'median-iqr')) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported comparison and center-spread pairing.');
        }
        const scene = pick(comparisonScenes);
        const firstHigher = random() < 0.5;
        return {data: profile === 'spread-scaled-overlap'
            ? overlapComparison(scene, statistics, pick(overlapShifts), pick([0, 1] as const), firstHigher)
            : populationComparison(scene, statistics, pick(frameShifts), firstHigher, drawIndex)};
    }
}

export default new ComparativeSamplesGenerator();
