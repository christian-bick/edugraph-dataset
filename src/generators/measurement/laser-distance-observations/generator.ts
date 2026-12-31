import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {laserDisplayStepMm, laserReadingMm} from '../../../types/problem-guards/laser-distance-observation.ts';
import type {LaserDistanceObservationProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {type LaserDistanceObservationsGeneratorConfig, LaserDistanceObservationsGeneratorSchema} from './spec.ts';

export class LaserDistanceObservationsGenerator implements ProblemGenerator<LaserDistanceObservationProblem, LaserDistanceObservationsGeneratorConfig> {
    readonly type = 'measurement' as const;
    readonly schema = LaserDistanceObservationsGeneratorSchema;

    generate(): ProblemStub<LaserDistanceObservationProblem> {
        const referencePoint = pick(['front', 'rear'] as const);
        const bodyLengthMm = pick([120, 135, 150]);
        const decimalPlaces = pick([2, 3] as const);
        const step = laserDisplayStepMm(decimalPlaces);
        // Include readings whose last displayed digit is zero so recording precision matters.
        const spacing = step * pick([1, 10]);
        const readingCentre = spacing * randomInteger(Math.ceil(6100 / spacing), Math.floor(9500 / spacing));
        const halfStep = Math.floor((step - 1) / 2);
        const distanceFromReference = readingCentre + randomInteger(-halfStep, halfStep);
        const lensToTargetMm = distanceFromReference - (referencePoint === 'rear' ? bodyLengthMm : 0);
        return {data: {
            kind: 'laser-distance-observation', referencePoint, bodyLengthMm, lensToTargetMm,
            reading: {unit: 'm', decimalPlaces, millimetres: laserReadingMm(lensToTargetMm, bodyLengthMm, referencePoint, decimalPlaces)}
        }};
    }
}
