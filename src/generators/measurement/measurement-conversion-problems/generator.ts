import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {
    MeasurementConversionPair,
    MeasurementConversionStoryProblem
} from '../../../types/problems.ts';
import {measurementConversionPairSeeds} from '../helpers.ts';
import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {conversionStoryTuples} from './numeric-domain.ts';
import {
    MeasurementConversionProblemsGeneratorConfig,
    MeasurementConversionProblemsGeneratorSchema
} from './spec.ts';

const buildStory = (
    pair: MeasurementConversionPair,
    numberKind: MeasurementConversionStoryProblem['numberKind'],
    range: CanonicalNumericRange, indices: readonly number[]
): MeasurementConversionStoryProblem => {
    const tuples = conversionStoryTuples(pair.id, numberKind, range);
    if (!indices.length || indices.some(index => !tuples[index])) throw new GeneratorValidationError('measurement-conversion-problems', 'Unsupported canonical range.');
    const {sourceSide, largerHundredths, additionalTargetHundredths} = tuples[indices[Math.floor(random() * indices.length)]!]!;
    const smallerHundredths = largerHundredths * pair.factor;
    const convertedTargetHundredths = sourceSide === 'larger'
        ? smallerHundredths
        : largerHundredths;

    return {
        kind: 'measurement-conversion-story',
        pair: {...pair},
        numberKind,
        sourceSide,
        conversion: {largerHundredths, smallerHundredths},
        additionalTargetHundredths,
        totalTargetHundredths: convertedTargetHundredths + additionalTargetHundredths
    };
};

export class MeasurementConversionProblemsGenerator implements ProblemGenerator<
    MeasurementConversionStoryProblem,
    MeasurementConversionProblemsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'measurement';
    schema = MeasurementConversionProblemsGeneratorSchema;

    generate(
        config: MeasurementConversionProblemsGeneratorConfig
    ): ProblemStub<MeasurementConversionStoryProblem> {
        validateConfigFields('measurement-conversion-problems', config, ['profile']);
        const profile = config.profile!;
        validateConfigFields('measurement-conversion-problems', profile, ['unitPair', 'numberKind', 'range', 'indices']);
        const pair = measurementConversionPairSeeds[profile.unitPair];
        if (!pair || !['integer', 'decimal'].includes(profile.numberKind))
            throw new GeneratorValidationError('measurement-conversion-problems', 'Unsupported unit pair or number kind.');
        return {data: buildStory(pair, profile.numberKind, profile.range, profile.indices)};
    }
}
