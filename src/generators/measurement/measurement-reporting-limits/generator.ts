import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MeasurementReportingLimitProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {MeasurementReportingLimitsGeneratorSchema, type MeasurementReportingLimitsGeneratorConfig} from './spec.ts';

export class MeasurementReportingLimitsGenerator implements ProblemGenerator<MeasurementReportingLimitProblem, MeasurementReportingLimitsGeneratorConfig> {
    type: AbstractProblem['type'] = 'measurement';
    schema = MeasurementReportingLimitsGeneratorSchema;

    generate(config: MeasurementReportingLimitsGeneratorConfig): ProblemStub<MeasurementReportingLimitProblem> {
        validateConfigFields('measurement-reporting-limits', config, ['readingPlaces']);
        const readingPlaces = config.readingPlaces;
        if (readingPlaces !== 2 && readingPlaces !== 3) {
            throw new GeneratorValidationError('measurement-reporting-limits', 'The reading must end at hundredths or thousandths.');
        }
        const unit = pick(['kg', '°C'] as const);
        const places: 1 | 2 = readingPlaces === 2 ? 1 : 2;
        const scale = 10 ** places;
        const lower = {places, coefficient: unit === 'kg' ? randomInteger(scale, 12 * scale - 1) : randomInteger(12 * scale, 35 * scale - 1)};
        const upper = {places, coefficient: lower.coefficient + 1};
        const lastDigit = pick([1, 2, 3, 4, 6, 7, 8, 9] as const);
        const reading = {places: readingPlaces, coefficient: 10 * lower.coefficient + lastDigit};
        const uncertainty = {places, coefficient: pick([2, 3, 5] as const)};
        const finer = {places: reading.places, coefficient: 10 * (random() < 0.5 ? lower.coefficient : upper.coefficient)};
        const coarser = {places: places === 1 ? 0 as const : 1 as const, coefficient: Math.floor((reading.coefficient + 50) / 100)};
        return {data: {
            kind: 'measurement-reporting-limit', unit, reading, uncertainty,
            report: lastDigit < 5 ? lower : upper, candidates: {lower, upper, finer, coarser}
        }};
    }
}
