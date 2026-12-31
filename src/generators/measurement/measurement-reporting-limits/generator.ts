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
        validateConfigFields('measurement-reporting-limits', config, ['readingPlaces', 'range']);
        const readingPlaces = config.readingPlaces;
        if (readingPlaces !== 2 && readingPlaces !== 3) {
            throw new GeneratorValidationError('measurement-reporting-limits', 'The reading must end at hundredths or thousandths.');
        }
        const range = config.range!;
        // Only the 10–20 band spans both units. Condition the original unit weights on that band.
        const kg = range <= 10 || (range === 20 && random() < 2 * 23 / (2 * 23 + 8 * 11));
        const unit = kg ? 'kg' : '°C';
        const [start, end] = range === 5 ? [1, 5] : range === 10 ? [5, 10]
            : range === 100 ? [20, 35] : kg ? [10, 12] : [12, 20];
        const places: 1 | 2 = readingPlaces === 2 ? 1 : 2;
        const scale = 10 ** places;
        const lower = {places, coefficient: randomInteger(start * scale, end * scale - 1)};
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
