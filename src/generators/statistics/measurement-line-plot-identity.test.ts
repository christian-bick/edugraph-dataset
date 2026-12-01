import {describe, expect, it} from 'vitest';
import type {MeasurementLinePlotFractionProblem} from '../../types/problems.ts';
import {measurementLinePlotIdentityData, measurementLinePlotIdentityVersion} from './measurement-line-plot-identity.ts';

const data: MeasurementLinePlotFractionProblem = {
    kind: 'beaker-liquid-line-plot', unit: 'cup', denominator: 8,
    observationNumerators: [12, 8, 10, 9, 10],
    relation: {operation: 'subtraction', minuendNumerator: 12, subtrahendNumerator: 9, resultNumerator: 3}
};

describe('measurement line-plot identity contract', () => {
    it('treats indistinguishable beakers as a multiset while retaining all other mathematical fields', () => {
        const projected = measurementLinePlotIdentityData(data);
        expect(projected).toEqual({...data, observationNumerators: [8, 9, 10, 10, 12]});
        expect(projected.observationNumerators.filter(value => value === 10)).toHaveLength(2);
        expect(projected.relation).toBe(data.relation);
        expect(data.observationNumerators).toEqual([12, 8, 10, 9, 10]);
        expect(measurementLinePlotIdentityData(projected)).toEqual(projected);
    });

    it('accepts frozen native data without mutating its array', () => {
        const frozen = Object.freeze({...data, observationNumerators: Object.freeze([...data.observationNumerators])}) as MeasurementLinePlotFractionProblem;
        expect(() => measurementLinePlotIdentityData(frozen)).not.toThrow();
        expect(measurementLinePlotIdentityData(frozen).observationNumerators).not.toBe(frozen.observationNumerators);
    });

    it('declares a version for precisely the owning payload type', () => {
        expect(measurementLinePlotIdentityVersion('MeasurementLinePlotFractionProblem')).toBe('beaker-observation-multiset-v1');
        for (const other of [undefined, null, 'MeasurementDataProblem', 'MeasurementExtremaProblem', 'ArithmeticPairProblem'])
            expect(measurementLinePlotIdentityVersion(other)).toBeUndefined();
    });
});
