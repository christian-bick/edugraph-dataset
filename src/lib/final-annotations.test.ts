import {describe, expect, it} from 'vitest';
import {Area, Scope} from 'edugraph-ts/generated';
import {finalAnnotationIssues, finalizeAnnotationLabels, resolvedAnnotationAreas} from './final-annotations.ts';
import {getRandomState, setSeed} from './random.ts';

describe('final annotation projection', () => {
    it('retains explicit Areas without adding specialization or structural ancestors', () => {
        expect(resolvedAnnotationAreas([Scope.IntegerNumbers, Area.DigitNotation, Area.DigitNotation, 'unknown']))
            .toEqual([Area.DigitNotation]);
        expect(resolvedAnnotationAreas([Area.DigitNotation, Area.NumberNotation]))
            .toEqual([Area.DigitNotation, Area.NumberNotation].sort());
        expect(resolvedAnnotationAreas([])).toEqual([]);
    });
    it('removes exact duplicates and strict specialization ancestors without inventing precision', () => {
        expect(finalizeAnnotationLabels([Scope.OperandCardinality, Scope.ThreeOperands, Scope.ThreeOperands]))
            .toEqual([Scope.ThreeOperands]);
        expect(finalizeAnnotationLabels([Scope.OperandCardinality])).toEqual([Scope.OperandCardinality]);
        expect(finalizeAnnotationLabels([Scope.NumericRange, Scope.NumbersSmaller10]))
            .toEqual([Scope.NumbersSmaller10]);
    });
    it('preserves independent mixed claims and structural parents in all dimensions', () => {
        const independent = [Scope.IntegerNumbers, Scope.ProperFractions, Scope.ImproperFractions,
            Scope.Tapemeter, Scope.LengthMeasurement, Area.Addition];
        expect(finalizeAnnotationLabels([...independent, Scope.FractionNumbers]))
            .toEqual([...independent].sort());
        expect(finalizeAnnotationLabels([Area.NumberNotation, Area.DigitNotation, Area.WritingNumbers]))
            .toEqual([Area.DigitNotation, Area.WritingNumbers].sort());
    });
    it('is pure and idempotent and leaves unknown eligibility to the label contract', () => {
        const labels = Object.freeze(['urn:unknown', Scope.ProperFractions, Scope.FractionNumbers]);
        setSeed(47);
        const state = getRandomState();
        const final = finalizeAnnotationLabels(labels);
        expect(finalizeAnnotationLabels(final)).toEqual(final);
        expect(final).toEqual([Scope.ProperFractions, 'urn:unknown']);
        expect(labels).toEqual(['urn:unknown', Scope.ProperFractions, Scope.FractionNumbers]);
        expect(getRandomState()).toBe(state);
        expect(finalizeAnnotationLabels([])).toEqual([]);
    });
    it('diagnoses bypasses without normalizing away their evidence', () => {
        const labels = [Scope.ProperFractions, Scope.FractionNumbers, Scope.ProperFractions];
        expect(finalAnnotationIssues(labels)).toEqual([
            'Final annotations contain duplicate labels.',
            `Final annotations contain redundant specialization ancestors: ${Scope.FractionNumbers}.`,
            'Final annotations are not in canonical order.'
        ]);
        expect(labels).toHaveLength(3);
        expect(finalAnnotationIssues(finalizeAnnotationLabels(labels))).toEqual([]);
        expect(finalAnnotationIssues([])).toEqual([]);
    });
});
