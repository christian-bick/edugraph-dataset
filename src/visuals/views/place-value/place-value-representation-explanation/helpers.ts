import {createWholeNumberPlaceValues} from '../../../../lib/whole-number-notation.ts';
import {isDenseArray, isRecord, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import type {WholeNumberRepresentation, WholeNumberRepresentationsProblem} from '../../../../types/problems.ts';

const isPositiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;

function isWholeNumberRepresentation(value: unknown): value is WholeNumberRepresentation {
    if (!isRecord(value) || !isPositiveInteger(value.number) || value.number > 1_000_000
        || !isDenseArray(value.sumOperands) || value.sumOperands.length !== 2 || !isDenseArray(value.placeValues)) {
        return false;
    }
    const [left, right] = value.sumOperands;
    const expectedPlaces = createWholeNumberPlaceValues(value.number);
    return isPositiveInteger(left) && isPositiveInteger(right) && left + right === value.number
        && value.placeValues.length === expectedPlaces.length
        && value.placeValues.every((place, index) => {
            const expected = expectedPlaces[index]!;
            return isRecord(place) && place.name === expected.name && place.exponent === expected.exponent
                && Object.is(place.digit, expected.digit) && Object.is(place.value, expected.value);
        });
}

export function isWholeNumberRepresentationsProblem(value: unknown): value is WholeNumberRepresentationsProblem {
    if (!isRecord(value) || !isDenseArray(value.representations) || value.representations.length !== 2) {
        return false;
    }
    const [varied, endpoint] = value.representations;
    return isWholeNumberRepresentation(varied)
        && varied.number < 1_000_000 && varied.sumOperands[0] >= 10_000 && varied.sumOperands[1] < 10
        && isWholeNumberRepresentation(endpoint)
        && endpoint.number === 1_000_000 && endpoint.sumOperands[0] === 999_999 && endpoint.sumOperands[1] === 1;
}
