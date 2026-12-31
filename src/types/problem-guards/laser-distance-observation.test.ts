import {describe, expect, it} from 'vitest';
import type {LaserDistanceObservationProblem} from '../laser-distance-observation.ts';
import {isLaserDistanceObservationProblem, laserDisplayStepMm, laserReadingMm} from './laser-distance-observation.ts';

const rear = {
    kind: 'laser-distance-observation', referencePoint: 'rear', bodyLengthMm: 120, lensToTargetMm: 7278,
    reading: {unit: 'm', millimetres: 7400, decimalPlaces: 2}
} as const satisfies LaserDistanceObservationProblem;

describe('laser observations', () => {
    it('uses the selected edge before rounding to the display resolution', () => {
        expect(laserReadingMm(7278, 120, 'front', 2)).toBe(7280);
        expect(laserReadingMm(7278, 120, 'rear', 2)).toBe(7400);
        expect(laserReadingMm(7278, 120, 'rear', 3)).toBe(7398);
        expect(laserReadingMm(7275, 120, 'front', 2)).toBe(7280);
        expect(laserDisplayStepMm(2)).toBe(10);
        expect(laserDisplayStepMm(3)).toBe(1);
    });

    it('requires a reading that agrees with the distance, edge, unit and precision', () => {
        expect(isLaserDistanceObservationProblem(rear)).toBe(true);
        expect(isLaserDistanceObservationProblem({...rear, referencePoint: 'front'})).toBe(false);
        expect(isLaserDistanceObservationProblem({...rear, bodyLengthMm: 0})).toBe(false);
        expect(isLaserDistanceObservationProblem({...rear, reading: {...rear.reading, unit: 'cm'}})).toBe(false);
        expect(isLaserDistanceObservationProblem({...rear, reading: {...rear.reading, decimalPlaces: 3}})).toBe(false);
        expect(isLaserDistanceObservationProblem({...rear, reading: {...rear.reading, millimetres: 5000}})).toBe(false);
        expect(isLaserDistanceObservationProblem(null)).toBe(false);
    });
});
