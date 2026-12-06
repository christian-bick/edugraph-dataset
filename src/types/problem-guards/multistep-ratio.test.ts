import {describe, expect, it} from 'vitest';
import type {MultistepRatioProblem} from '../problems.ts';
import {isMultistepRatioProblem} from './multistep-ratio.ts';

const whole = (numerator: number) => ({numerator, denominator: 1});
const mixture: MultistepRatioProblem = {
    kind: 'multistep-ratio',
    unit: 'cups',
    firstBatchTotal: whole(10),
    firstBatchUnitPart: whole(2),
    secondBatchScale: {numerator: 3, denominator: 2},
    ingredients: [
        {name: 'orange juice', parts: 2, firstBatchAmount: whole(4), secondBatchAmount: whole(6)},
        {name: 'pineapple juice', parts: 3, firstBatchAmount: whole(6), secondBatchAmount: whole(9)}
    ]
};

describe('multistep ratio evidence', () => {
    it('checks one exact ratio and preserves it when scaling both ingredients', () => {
        expect(isMultistepRatioProblem(mixture)).toBe(true);
    });

    it('rejects contradictions in the split, both scales and the semantic quantities', () => {
        const [first, second] = mixture.ingredients;
        expect(isMultistepRatioProblem({...mixture, firstBatchTotal: whole(12)})).toBe(false);
        expect(isMultistepRatioProblem({...mixture, firstBatchUnitPart: whole(3)})).toBe(false);
        expect(isMultistepRatioProblem({...mixture, secondBatchScale: whole(3)})).toBe(false);
        expect(isMultistepRatioProblem({...mixture, ingredients: [first, {...second, firstBatchAmount: whole(4)}]})).toBe(false);
        expect(isMultistepRatioProblem({...mixture, ingredients: [{...first, secondBatchAmount: whole(5)}, second]})).toBe(false);
        expect(isMultistepRatioProblem({...mixture, ingredients: [first, {...second, name: first.name}]})).toBe(false);
    });
});
