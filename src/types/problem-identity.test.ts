import {describe, expect, it} from 'vitest';
import type {MeasurementLinePlotFractionProblem} from './problems.ts';
import {projectProblemIdentityData, problemIdentityVersion} from './problem-identity.ts';

const data: MeasurementLinePlotFractionProblem = {
    kind: 'beaker-liquid-line-plot', unit: 'cup', denominator: 8,
    observationNumerators: [12, 8, 10, 9, 10],
    relation: {operation: 'subtraction', minuendNumerator: 12, subtrahendNumerator: 9, resultNumerator: 3}
};

describe('problem identity projections', () => {
    it('treats indistinguishable beakers as a multiset while retaining all other mathematical fields', () => {
        const projected = projectProblemIdentityData(data) as MeasurementLinePlotFractionProblem;
        expect(projected).toEqual({...data, observationNumerators: [8, 9, 10, 10, 12]});
        expect(projected.observationNumerators.filter(value => value === 10)).toHaveLength(2);
        expect(projected.relation).toBe(data.relation);
        expect(data.observationNumerators).toEqual([12, 8, 10, 9, 10]);
        expect(projectProblemIdentityData(projected)).toEqual(projected);
    });

    it('accepts frozen native data without mutating its array', () => {
        const frozen = Object.freeze({...data, observationNumerators: Object.freeze([...data.observationNumerators])}) as MeasurementLinePlotFractionProblem;
        const projected = projectProblemIdentityData(frozen) as MeasurementLinePlotFractionProblem;
        expect(projected.observationNumerators).not.toBe(frozen.observationNumerators);
    });

    it('declares a version for precisely the owning payload type', () => {
        expect(problemIdentityVersion('MeasurementLinePlotFractionProblem')).toBe('beaker-observation-multiset-v1');
        for (const other of [undefined, null, 'MeasurementDataProblem', 'MeasurementExtremaProblem', 'ArithmeticPairProblem'])
            expect(problemIdentityVersion(other)).toBeUndefined();
    });

    it('passes through root payloads without an applicable projection', () => {
        for (const root of [null, 3, ['ordered'], {kind: 'toString'}, {kind: 7}, {nested: data},
            {kind: data.kind}, {kind: data.kind, observationNumerators: 'ordered'}]) {
            expect(projectProblemIdentityData(root)).toBe(root);
        }
    });
});
