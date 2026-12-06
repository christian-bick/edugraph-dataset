import {describe, expect, it} from 'vitest';
import {makeSignedRationalAxis, makeSignedRationalLocation} from '../../generators/number/signed-rational-axis-helpers.ts';
import type {RationalLineRelationProblem} from '../problems.ts';
import {isRationalLineRelationProblem} from './rational-line-relations.ts';

const axis = makeSignedRationalAxis({numerator: 1, denominator: 3}, -4, 4);
const start = makeSignedRationalLocation(axis, 3);
const end = makeSignedRationalLocation(axis, 1);
const relation = {
    kind: 'rational-line-relations', axis, start, end,
    relation: 'directed-sum',
    displacement: {numerator: -2, denominator: 3},
    magnitude: {numerator: 2, denominator: 3}
} as const satisfies RationalLineRelationProblem;

describe('rational line relation guard', () => {
    it('checks the movement and connection to the exact scale', () => {
        expect(isRationalLineRelationProblem(relation)).toBe(true);
        expect(isRationalLineRelationProblem({...relation, end: {...end, tickIndex: 2}})).toBe(false);
        expect(isRationalLineRelationProblem({...relation, end: start})).toBe(false);
        expect(isRationalLineRelationProblem({...relation, magnitude: relation.displacement})).toBe(false);
    });

    it('checks inverse subtraction preserves the endpoint', () => {
        const subtraction = {
            kind: 'rational-line-relations', axis, start, end,
            relation: 'subtract-as-inverse',
            subtrahend: relation.magnitude,
            inverse: relation.displacement
        } as const satisfies RationalLineRelationProblem;
        expect(isRationalLineRelationProblem(subtraction)).toBe(true);
        expect(isRationalLineRelationProblem({...subtraction, inverse: subtraction.subtrahend})).toBe(false);
        expect(isRationalLineRelationProblem({...subtraction, subtrahend: {numerator: 0, denominator: 1}})).toBe(false);
    });

    it('checks both ordered differences and their common positive distance', () => {
        const distance = {
            kind: 'rational-line-relations', axis, start, end,
            relation: 'distance',
            forwardDifference: relation.displacement,
            reverseDifference: relation.magnitude,
            distance: relation.magnitude,
            context: {kind: 'elevation', reference: 'sea-level', unit: 'meters'}
        } as const satisfies RationalLineRelationProblem;
        expect(isRationalLineRelationProblem(distance)).toBe(true);
        expect(isRationalLineRelationProblem({...distance, reverseDifference: relation.displacement})).toBe(false);
        expect(isRationalLineRelationProblem({...distance, distance: relation.displacement})).toBe(false);
        expect(isRationalLineRelationProblem({...distance, context: {...distance.context, unit: 'degrees-celsius'}})).toBe(false);
    });
});
