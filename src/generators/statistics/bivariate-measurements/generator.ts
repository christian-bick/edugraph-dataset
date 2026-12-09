import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {BivariateModelObservationProblem} from '../../../types/problems.ts';
import {drawBivariateMeasurement} from '../bivariate-measurement-draw.ts';
import {BivariateMeasurementsGeneratorSchema, type BivariateMeasurementsGeneratorConfig} from './spec.ts';
import {drawModelStudy} from './study.ts';

const generatorId = 'bivariate-measurements';

export class BivariateMeasurementsGenerator implements ProblemGenerator<BivariateModelObservationProblem, BivariateMeasurementsGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = BivariateMeasurementsGeneratorSchema;

    generate(config: BivariateMeasurementsGeneratorConfig): ProblemStub<BivariateModelObservationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const {profile} = config;
        if (profile === 'compare-families' || profile === 'fit-affine' || profile === 'fit-exponential'
            || profile === 'predict-exponential' || profile === 'correlation') return {data: drawModelStudy(profile)};
        if (!profile || !['paired', 'linear-model', 'prediction', 'parameters'].includes(profile)) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported profile.');
        }
        return {data: drawBivariateMeasurement(profile)};
    }
}

export default new BivariateMeasurementsGenerator();
