import {describe, expect, it} from 'vitest';
import type {AdditiveChangeProblem} from '../problems.ts';
import {isAdditiveChangeProblem} from './additive-change.ts';

const addition: AdditiveChangeProblem = {
    kind: 'additive-change', operation: 'addition', initialObjectIds: [1, 2, 3, 4], changedObjectIds: [9, 8],
    resultObjectIds: [4, 3, 2, 1, 8, 9]
};
const subtraction: AdditiveChangeProblem = {
    kind: 'additive-change', operation: 'subtraction', initialObjectIds: [1, 2, 3, 4, 5, 6], changedObjectIds: [5, 2],
    resultObjectIds: [6, 4, 3, 1]
};

describe('additive collection membership', () => {
    it('recognizes genuine union and difference regardless of order within each set', () => {
        expect(isAdditiveChangeProblem(addition)).toBe(true);
        expect(isAdditiveChangeProblem(subtraction)).toBe(true);
    });

    it.each([
        null, {kind: 'counting'}, {...addition, operation: 'division'}, {...addition, initialObjectIds: [1, 1, 3, 4]},
        {...addition, initialObjectIds: [0, 1, 2, 3]}, {...addition, changedObjectIds: []},
        {...addition, changedObjectIds: [2, 9]}, {...addition, resultObjectIds: [1, 2, 3, 4, 8, 10]},
        {...addition, resultObjectIds: [1, 2, 3, 4, 8, 9, 10]},
        {...subtraction, changedObjectIds: [2, 8]}, {...subtraction, resultObjectIds: [1, 2, 3, 4]},
        {...subtraction, resultObjectIds: [1, 3, 4, 8]}, {...subtraction, resultObjectIds: []}
    ])('rejects invalid object membership %#', value => {
        expect(isAdditiveChangeProblem(value)).toBe(false);
    });
});
